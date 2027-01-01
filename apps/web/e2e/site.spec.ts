import { expect, test, type Page } from '@playwright/test';

const TURNSTILE = 'https://challenges.cloudflare.com/turnstile/v0/api.js';

/** Fake Turnstile: adds the hidden token field the real widget would add. */
async function stubTurnstile(page: Page, token: string | null = 'test-token') {
  const body = `
    window.turnstile = { reset() {} };
    ${token ? `document.querySelectorAll('.cf-turnstile').forEach((el) => {
      const input = document.createElement('input');
      input.type = 'hidden'; input.name = 'cf-turnstile-response'; input.value = ${JSON.stringify(token)};
      el.appendChild(input);
    });` : ''}`;
  await page.route(TURNSTILE, (route) =>
    route.fulfill({ contentType: 'application/javascript', body }),
  );
}

function watchCsp(page: Page) {
  const violations: string[] = [];
  page.on('console', (msg) => {
    if (/Content Security Policy|Refused to/i.test(msg.text())) violations.push(msg.text());
  });
  return violations;
}

async function fillForm(page: Page) {
  await page.getByLabel('الاسم').fill('زائر تجريبي');
  await page.getByLabel('البريد الإلكتروني').fill('visitor@example.com');
  await page.locator('#service').selectOption({ index: 1 });
  await page.getByLabel('الرسالة').fill('أرغب في أتمتة تقارير الجهات المانحة.');
}

test('Arabic home page is right-to-left with no CSP violations', async ({ page }) => {
  const violations = watchCsp(page);
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(violations).toEqual([]);
});

test('pages carry the security headers', async ({ request }) => {
  const res = await request.get('/contact/');
  const headers = res.headers();
  expect(headers['x-frame-options']).toBe('DENY');
  expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(headers['strict-transport-security']).toContain('max-age=');
  expect(headers['x-content-type-options']).toBe('nosniff');
});

test('the API is reached through the site and refuses other origins', async ({ request }) => {
  expect(await (await request.get('/api/health')).json()).toEqual({ ok: true });
  const res = await request.post('/api/contact', {
    headers: { origin: 'https://evil.example' },
    data: {},
  });
  expect(res.status()).toBe(403);
});

for (const path of ['/', '/en/']) {
  test(`skills strip never shows an empty gap on ${path}`, async ({ page }) => {
    await page.goto(path);
    for (let i = 0; i < 4; i++) {
      await page.waitForTimeout(500);
      const gap = await page.evaluate(() => {
        const strip = document.querySelector('.marquee')!.getBoundingClientRect();
        const items = [...document.querySelectorAll('.marquee .tag-icon')].map((e) =>
          e.getBoundingClientRect(),
        );
        const right = Math.max(...items.map((r) => r.right));
        const left = Math.min(...items.map((r) => r.left));
        return Math.max(0, strip.right - right) + Math.max(0, left - strip.left);
      });
      expect(gap).toBe(0);
    }
  });
}

test('every icon except the menu buttons is animated', async ({ page }) => {
  await page.goto('/about/');
  const still = await page.evaluate(() =>
    [...document.querySelectorAll('svg.ico')]
      .filter((i) => getComputedStyle(i).animationName === 'none')
      .filter((i) => !i.classList.contains('ico-still')).length,
  );
  expect(still).toBe(0);
});

test('English home page is left-to-right', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
});

for (const path of ['/', '/about/', '/contact/', '/packages/', '/en/']) {
  test(`no horizontal scroll on ${path}`, async ({ page }) => {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test('contact form sends JSON to the API and confirms', async ({ page }) => {
  const violations = watchCsp(page);
  await stubTurnstile(page);
  let sent: Record<string, unknown> | undefined;
  await page.route('**/api/contact', async (route) => {
    sent = route.request().postDataJSON();
    await route.fulfill({ json: { ok: true } });
  });

  await page.goto('/contact/');
  await fillForm(page);
  await page.getByRole('button', { name: 'إرسال' }).click();

  await expect(page.getByRole('status')).toContainText('وصلت رسالتك');
  expect(sent).toMatchObject({
    name: 'زائر تجريبي',
    email: 'visitor@example.com',
    lang: 'ar',
    turnstileToken: 'test-token',
    website: '',
  });
  await expect(page.getByLabel('الاسم')).toHaveValue('');
  expect(violations).toEqual([]);
});

test('contact form explains rate limiting', async ({ page }) => {
  await stubTurnstile(page);
  await page.route('**/api/contact', (route) =>
    route.fulfill({ status: 429, json: { ok: false, error: 'rate_limited' } }),
  );
  await page.goto('/contact/');
  await fillForm(page);
  await page.getByRole('button', { name: 'إرسال' }).click();
  await expect(page.getByRole('status')).toContainText('انتظر دقيقة');
});

test('contact form asks for verification before sending', async ({ page }) => {
  await stubTurnstile(page, null);
  let called = false;
  await page.route('**/api/contact', (route) => {
    called = true;
    return route.fulfill({ json: { ok: true } });
  });
  await page.goto('/contact/');
  await fillForm(page);
  await page.getByRole('button', { name: 'إرسال' }).click();
  await expect(page.getByRole('status')).toContainText('خانة التحقق');
  expect(called).toBe(false);
});

test.describe('request a project', () => {
  test('walks through four steps and sends one request for two services', async ({ page }) => {
    const violations = watchCsp(page);
    await stubTurnstile(page);
    let sent: Record<string, unknown> | undefined;
    await page.route('**/api/project-request', async (route) => {
      sent = route.request().postDataJSON();
      await route.fulfill({ json: { ok: true } });
    });

    await page.goto('/request/');
    // Software is chosen by default; add marketing as a second service.
    await page.locator('label.req-card', { hasText: 'التسويق الرقمي' }).click();
    // Each chosen service needs at least one type before moving on.
    await page.getByRole('button', { name: 'التالي' }).click();
    await expect(page.getByRole('status')).toContainText('في كل خدمة');
    await page.locator('label.req-chip', { hasText: 'إدارة حسابات التواصل' }).click();
    await page.locator('label.req-chip', { hasText: 'متجر إلكتروني' }).first().click();
    await page.getByRole('button', { name: 'التالي' }).click();

    // Step 2 refuses to continue without a description.
    await page.getByRole('button', { name: 'التالي' }).click();
    await expect(page.locator('#req-desc')).toBeVisible();
    await page.locator('#req-desc').fill('إدارة حسابات الجمعية على إنستقرام وإكس مع خطة شهرية.');
    await page.locator('#req-link').fill('https://drive.google.com/file/d/abc');
    await page.getByRole('button', { name: 'التالي' }).click();

    // Needs of both services are offered together.
    await page.locator('label.req-chip', { hasText: 'إنستقرام' }).click();
    await page.locator('label.req-chip', { hasText: 'لوحة تحكم وإدارة' }).click();
    await page.locator('label.req-chip', { hasText: 'خلال شهر' }).click();
    await page.getByRole('button', { name: 'التالي' }).click();

    await page.locator('#req-name').fill('عميل تجريبي');
    await page.locator('#req-email').fill('client@example.com');
    // WhatsApp needs a phone number.
    await page.locator('label.req-chip:has(input[name="contactMethod"][value="whatsapp"])').click();
    await page.getByRole('button', { name: 'إرسال الطلب' }).click();
    expect(sent).toBeUndefined();
    await page.locator('#req-phone').fill('+966 500000000');
    await page.getByRole('button', { name: 'إرسال الطلب' }).click();

    await expect(page.getByRole('heading', { name: 'وصل طلبك' })).toBeVisible();
    expect(sent).toMatchObject({
      categories: ['software', 'marketing'],
      types: ['software:website', 'software:store', 'marketing:social-accounts'],
      stage: 'partial',
      features: ['software:dashboard', 'marketing:instagram'],
      timeline: 'month',
      budget: 'unsure',
      contactMethod: 'whatsapp',
      phone: '+966 500000000',
      link: 'https://drive.google.com/file/d/abc',
      lang: 'ar',
      turnstileToken: 'test-token',
    });
    expect(violations).toEqual([]);
  });

  test('preselects the request type from the services page', async ({ page }) => {
    await page.goto('/request/?service=document-automation');
    await expect(page.locator('input[value="software:automation"]')).toBeChecked();
    await expect(page.locator('input[name="type"]:checked')).toHaveCount(1);
  });

  test('refuses to continue with no service chosen', async ({ page }) => {
    await page.goto('/request/');
    await page.locator('label.req-card', { hasText: 'برمجة وتطوير' }).click();
    await page.getByRole('button', { name: 'التالي' }).click();
    await expect(page.getByRole('status')).toContainText('خدمة واحدة على الأقل');
  });

  test('the request API refuses other origins', async ({ request }) => {
    const res = await request.post('/api/project-request', { headers: { origin: 'https://evil.example' }, data: {} });
    expect(res.status()).toBe(403);
  });
});

// The request entry must be reachable at every width, including phones in "desktop site" mode (~980px).
for (const width of [390, 800, 980, 1100, 1366]) {
  test(`request button is visible at ${width}px`, async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width, height: 800 } });
    await page.goto('/');
    // A first visit shows the consent banner over the bottom of a phone screen; answer it first.
    await page.locator('[data-consent-choice="denied"]').click();
    const entry = page.locator('.request-cta:visible, .request-fab:visible');
    await expect(entry).toHaveCount(1);
    await entry.click();
    await expect(page).toHaveURL(/\/request\/$/);
    await expect(page.locator('.request-fab')).toHaveCount(0);
    await page.close();
  });
}

test('the live project is promoted on the home page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('a.launch-bar')).toHaveAttribute('href', 'https://ejaz.sa/');
  await expect(page.locator('a.launch-bar')).toBeVisible();
  await expect(page.locator('.spotlight a.visit-btn')).toHaveAttribute('href', 'https://ejaz.sa/');
  await expect(page.locator('.available-pill')).toBeVisible();
  await expect(page.locator('.rating-stars svg')).toHaveCount(5);
});

test('the hero scene plays with the scroll and ends on the dashboard', async ({ page }) => {
  const violations = watchCsp(page);
  await page.goto('/');
  const scene = page.locator('[data-scene]');
  await expect(scene).toHaveClass(/is-live/, { timeout: 15_000 });
  await expect(scene.locator('li.is-on')).toHaveText('ملفات وأوراق متفرقة');
  await page.locator('.hero-statement').scrollIntoViewIfNeeded();
  await expect(scene.locator('li.is-on')).toHaveText('وتصير نظاماً تتابعه بنظرة');
  expect(violations).toEqual([]);
});

test('with reduced motion the hero shows one still picture and all its lines', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.scene-still')).toBeVisible();
  await expect(page.locator('.scene-steps li').nth(0)).toHaveCSS('opacity', '1');
  await expect(page.locator('.scene-steps li').nth(2)).toHaveCSS('opacity', '1');
  await expect(page.locator('.scene.is-live')).toHaveCount(0);
});

test('unfilled fields never show on project pages', async ({ page }) => {
  for (const id of ['archive-automation', 'nashr-platform', 'feasibility-studies', 'nonprofit-digital-transformation']) {
    await page.goto(`/projects/${id}/`);
    await expect(page.locator('main')).not.toContainText('【');
  }
});

test('the savings calculator updates as the sliders move', async ({ page }) => {
  await page.goto('/services/');
  const calc = page.locator('[data-calc]');
  await expect(calc.locator('[data-res="hours"]')).toHaveText('168');
  await calc.locator('[data-in="people"]').fill('3');
  await expect(calc.locator('[data-res="hours"]')).toHaveText('504');
  await expect(calc.locator('[data-res="days"]')).toHaveText('63');
});

test('FAQ answers open and close, and each page has its own preview card', async ({ page, request }) => {
  await page.goto('/request/');
  const second = page.locator('.faq-item').nth(1);
  await expect(second.locator('p')).toBeHidden();
  await second.locator('summary').click();
  await expect(second.locator('p')).toBeVisible();
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /og\/ar-request\.png$/);
  expect((await request.get('/manifest.webmanifest')).ok()).toBe(true);
});

test('looping motions rest off-screen and resume when scrolled to', async ({ page }) => {
  await page.goto('/');
  const state = (selector: string) =>
    page.locator(selector).first().evaluate((el) => getComputedStyle(el).animationPlayState);
  await expect.poll(() => state('footer svg.ico')).toBe('paused');
  expect(await state('main svg.ico')).toBe('running');
  await page.locator('footer').scrollIntoViewIfNeeded();
  await expect.poll(() => state('footer svg.ico')).toBe('running');
});

// Guards phone performance: a looping animation that runs on the main thread restyles the page every frame
// (about 120 times in two seconds). The rotating hero word and the reviews carousel add short bursts (up to ~55).
for (const path of ['/', '/about/']) {
  test(`${path} is quiet when idle (looping motions stay off the main thread)`, async ({ page }) => {
    await page.goto(path);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Performance.enable');
    const recalcs = async () =>
      (await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === 'RecalcStyleCount')!.value;
    await page.waitForTimeout(2500); // entrance effects and the number count-up finish
    const before = await recalcs();
    await page.waitForTimeout(2000);
    expect((await recalcs()) - before).toBeLessThan(80);
  });
}

test('privacy page is linked from the footer and the forms', async ({ page }) => {
  await page.goto('/contact/');
  await expect(page.locator('form a[href$="/privacy/"]')).toBeVisible();
  await page.goto('/request/');
  await expect(page.locator('form a[href$="/privacy/"]')).toHaveCount(1);
  await page.locator('footer a[href$="/privacy/"]').click();
  await expect(page).toHaveURL(/\/privacy\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('الخصوصية');
  // The tests run with a Turnstile key, so the page must describe direct sending rather than the email app.
  await expect(page.locator('main')).toContainText('Cloudflare Turnstile');
  await expect(page.locator('main')).not.toContainText('تطبيق البريد');
});

test('a project page shows its screenshot and describes itself to search engines', async ({ page }) => {
  await page.goto('/projects/ejaz-portal/');
  await expect(page.locator('figure.case-shot img')).toBeVisible();
  const data = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent()) ?? '{}');
  expect(data['@graph'][0]).toMatchObject({ '@type': 'CreativeWork', sameAs: 'https://ejaz.sa/' });
  expect(data['@graph'][1]['@type']).toBe('BreadcrumbList');
});

test('the booking button opens the Google Calendar booking page in a new tab', async ({ page }) => {
  for (const path of ['/contact/', '/']) {
    await page.goto(path);
    const button = page.locator('[data-booking]');
    await expect(button).toBeVisible();
    await expect(button).toHaveAttribute('href', /^https:\/\/calendar\.google\.com\/calendar\/appointments\/schedules\//);
    await expect(button).toHaveAttribute('target', '_blank');
    await expect(button).toHaveAttribute('rel', /noopener/);
  }
});

test('an ad landing page carries the short form with its service preselected and loads no Google tag before consent', async ({ page }) => {
  const tagRequests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('googletagmanager.com')) tagRequests.push(request.url());
  });
  await page.goto('/lp/nonprofits/');
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('#service')).toHaveValue('nonprofit-transformation');
  await expect(page.locator('a[href^="https://wa.me/"]:visible').first()).toBeVisible();
  await expect(page.locator('[data-consent]')).toBeVisible();
  expect(tagRequests).toHaveLength(0);
  await page.locator('[data-consent-choice="denied"]').click();
  await expect(page.locator('[data-consent]')).toBeHidden();
  expect(tagRequests).toHaveLength(0);
  await page.goto('/en/lp/websites-stores/');
  await expect(page.locator('#service')).toHaveValue('web-mobile-apps');
});

test.describe('packages', () => {
  test('lists eight priced packages, each opening its own order', async ({ page }) => {
    const violations = watchCsp(page);
    await page.goto('/packages/');
    const cards = page.locator('[data-package]');
    await expect(cards).toHaveCount(8);
    for (const card of await cards.all()) {
      const id = await card.getAttribute('data-package');
      await expect(card.getByRole('link')).toHaveAttribute('href', new RegExp(`/request/\\?package=${id}$`));
      await expect(card.getByText(/\d ريال/).first()).toBeVisible();
    }
    expect(violations).toEqual([]);
  });

  test('orders a package in two steps and sends its name and price', async ({ page }) => {
    await stubTurnstile(page);
    let sent: Record<string, unknown> = {};
    await page.route('**/api/project-request', async (route) => {
      sent = route.request().postDataJSON();
      await route.fulfill({ json: { ok: true } });
    });
    await page.goto('/request/?package=storebasic');
    await expect(page.locator('[data-chosen]')).toContainText('تجهيز متجر سلة: الأساسية');
    await expect(page.locator('[data-chosen]')).toContainText('850 ريالاً');
    await expect(page.locator('[data-dot]:visible')).toHaveCount(2);
    await page.locator('#req-desc').fill('متجر عطور وعندي عشرة منتجات.');
    await page.locator('[data-next]').click();
    await page.locator('#req-name').fill('زائر تجريبي');
    await page.locator('#req-email').fill('visitor@example.com');
    await page.locator('[data-submit]').click();
    await expect(page.locator('[data-done]')).toBeVisible();
    await expect(page.locator('[data-sent-text]')).toContainText('خلال يوم عمل');
    await expect(page.locator('[data-pay]')).toBeHidden();
    expect(sent.categories).toEqual(['software']);
    expect(sent.types).toEqual(['software:store']);
    expect(sent.budget).toBe('lt5k');
    expect(String(sent.description)).toMatch(/^الباقة: تجهيز متجر سلة: الأساسية — 850 ريالاً\n\nمتجر عطور/);
  });

  test('lists priced add-ons under every package', async ({ page }) => {
    await page.goto('/packages/');
    for (const card of await page.locator('[data-package]').all()) {
      await card.locator('summary').click();
      await expect(card.locator('[data-addon-price]').first()).toHaveText(/^\+[\d,]+ ريال/);
    }
  });

  test('add-ons change the total and travel with the order', async ({ page }) => {
    await stubTurnstile(page);
    let sent: Record<string, unknown> = {};
    await page.route('**/api/project-request', async (route) => {
      sent = route.request().postDataJSON();
      await route.fulfill({ json: { ok: true } });
    });
    await page.goto('/request/?package=landing');
    await expect(page.locator('[data-addons]:visible')).toHaveCount(1);
    const total = page.locator('[data-total]');
    await expect(total).toHaveText('890 ريالاً');
    const section = page.locator('[data-addons="landing"] [data-addon="section"]');
    const minus = section.locator('[data-less]');
    const plus = section.locator('[data-more]');
    await expect(minus).toBeDisabled();
    for (let i = 0; i < 4; i++) await plus.click();
    await expect(section.locator('[data-qty]')).toHaveText('4');
    await expect(plus).toBeDisabled();
    await minus.click();
    await minus.click();
    await page.locator('[data-addons="landing"] [data-addon="english"]').click();
    await expect(total).toHaveText('1,420 ريالاً');
    await page.locator('[data-addons="landing"] [data-addon="care"]').click();
    await expect(total).toHaveText('1,420 ريالاً + 350 ريالاً شهرياً');
    await page.locator('#req-desc').fill('صفحة لحملة عطور جديدة.');
    await page.locator('[data-next]').click();
    await page.locator('#req-name').fill('زائر تجريبي');
    await page.locator('#req-email').fill('visitor@example.com');
    await page.locator('[data-submit]').click();
    await expect(page.locator('[data-done]')).toBeVisible();
    expect(sent.description).toBe(
      'الباقة: صفحة هبوط لنشاطك — 890 ريالاً\nالإضافات:\n- قسم إضافي × 2 — 180 ريالاً\n- نسخة إنجليزية من الصفحة — 350 ريالاً\n- عناية شهرية بعد التسليم — 350 ريالاً شهرياً\nالإجمالي: 1,420 ريالاً + 350 ريالاً شهرياً\n\nصفحة لحملة عطور جديدة.',
    );
  });

  test('a monthly package keeps one monthly total, in both languages', async ({ page }) => {
    await page.goto('/request/?package=content');
    await page.locator('[data-addons="content"] [data-addon="posts"] [data-more]').click();
    await expect(page.locator('[data-total]')).toHaveText('1,900 ريال شهرياً');
    // The choice made in Arabic is still there in English.
    await page.goto('/en/request/?package=content');
    await expect(page.locator('[data-total]')).toHaveText('SAR 1,900 per month');
  });

  test('no add-ons show without a package', async ({ page }) => {
    await page.goto('/request/');
    await expect(page.locator('[data-addons]:visible')).toHaveCount(0);
    await expect(page.locator('[data-total]')).toBeHidden();
  });

  test('extras, their total and the order stay in step after a reload and a language switch', async ({ page }) => {
    await page.goto('/request/?package=landing');
    const card = (id: string) => page.locator(`[data-addons="landing"] [data-addon="${id}"]`);
    await card('english').click();
    await card('section').locator('[data-more]').click();
    await page.reload();
    await expect(card('english').locator('input')).toBeChecked();
    await expect(card('section').locator('[data-qty]')).toHaveText('1');
    await expect(page.locator('[data-total]')).toHaveText('1,330 ريالاً');
    await page.locator('header a[hreflang="en"]').click();
    await expect(page).toHaveURL(/\/en\/request\/\?package=landing$/);
    await expect(page.locator('[data-total]')).toHaveText('SAR 1,330');
  });

  test('the total stays in sight on the contact step', async ({ page }) => {
    await page.goto('/request/?package=consult');
    await page.locator('[data-addons="consult"] [data-more]').click();
    await page.locator('#req-desc').fill('استشارة عن متجر جديد.');
    await page.locator('[data-next]').click();
    await expect(page.locator('#req-name')).toBeVisible();
    await expect(page.locator('[data-total]')).toBeVisible();
    await expect(page.locator('[data-total]')).toHaveText('360 ريالاً');
  });

  test('Enter on the first step moves on instead of sending, and a bare link gets its https', async ({ page }) => {
    await stubTurnstile(page);
    let calls = 0;
    await page.route('**/api/project-request', async (route) => {
      calls++;
      await route.fulfill({ json: { ok: true } });
    });
    await page.goto('/request/?package=landing');
    await page.locator('#req-desc').fill('صفحة لمحل قهوة جديد.');
    await page.locator('#req-link').fill('instagram.com/shop');
    await page.locator('#req-link').press('Enter');
    await expect(page.locator('#req-name')).toBeVisible();
    await expect(page.locator('#req-link')).toHaveValue('https://instagram.com/shop');
    expect(calls).toBe(0);
  });

  test('the 3D tour builds a scene, switches package and points the order at it', async ({ page }) => {
    const violations = watchCsp(page);
    // Reduced motion: the finished scene is drawn once, with no looping frames to wait for.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/packages/');
    await page.getByRole('button', { name: 'رفض' }).click();
    await expect(page.locator('.world.is-live')).toBeVisible({ timeout: 20_000 });
    await page.locator('[data-world-tab="docs"]').click();
    await expect(page.locator('[data-world-title]')).toHaveText('أتمتة تقرير أو نموذج عربي');
    await expect(page.locator('[data-world-order]')).toHaveAttribute('href', /\?package=docs$/);
    await expect(page.locator('[data-world-tab][aria-current]')).toHaveCount(1);
    await expect(page.locator('[data-world-motion]')).toHaveText('تشغيل الحركة');
    expect(violations).toEqual([]);
  });

  test('ignores an unknown package and keeps the four-step form', async ({ page }) => {
    await page.goto('/request/?package=toString');
    await expect(page.locator('[data-chosen]')).toBeHidden();
    await expect(page.locator('[data-dot]:visible')).toHaveCount(4);
  });
});
