import { webkit, devices } from 'playwright';
import 'dotenv/config';

(async () => {
  const browser = await webkit.launch({ 
    headless: false,
    args: ['--remote-debugging-port=9222']
  });
  
  // Emulate iPhone 16 Pro
  // Physical resolution: 1206 x 2622 px
  // Viewport: 402 x 874 px (with 3x device pixel ratio)
  const iphone16Pro = {
    ...devices['iPhone 16 Pro'],
    viewport: { width: 402, height: 874 },
    deviceScaleFactor: 3,
    // Use Chrome user-agent to match browser behavior
    userAgent: 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
    hasTouch: true,
    isMobile: true,
  };
  
  // Load session value from environment
  const sessionValue = process.env.SESSION_VALUE;
  const baseDomain = process.env.BASE_DOMAIN;
  
  if (!sessionValue || !baseDomain) {
    throw new Error('SESSION_VALUE, BASE_DOMAIN, and BASE_PATH must be set in .env file');
  }
  
  const baseUrl = `https://${baseDomain}/#/68d41bca1362dc0c297f388a/691f5499c48cd9dc363dc661/68e535eac2de69eccb7e9c39`
  
  const startSession = async () => {
    const context = await browser.newContext(iphone16Pro);

    await context.addCookies([
        {
        name: 'session',
        value: sessionValue,
        domain: baseDomain,
        path: '/',
        httpOnly: true,
        secure: false,
        sameSite: 'Lax',
        }
    ]);
    
    const page = await context.newPage();

    // Expose function to Node.js environment
    await page.exposeFunction('debugReload', async () => {
        console.log('Restarting session (New Instance)...');
        await context.close();
        await startSession();
    });

    // Inject button on every page load
    await page.addInitScript(() => {
        const createButton = () => {
            // Remove existing button if present
            const existing = document.getElementById('playwright-reload-btn');
            if (existing) existing.remove();

            const btn = document.createElement('button');
            btn.id = 'playwright-reload-btn';
            btn.textContent = '🔄';
            btn.title = 'New Instance (Clear Cache & Reload)';
            Object.assign(btn.style, {
                position: 'fixed',
                top: '10px',
                right: '10px',
                zIndex: '99999',
                width: '36px',
                height: '36px',
                padding: '0',
                background: 'rgba(255, 68, 68, 0.9)',
                color: 'white',
                border: 'none',
                borderRadius: '50%',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                fontSize: '18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s ease'
            });

            btn.onclick = () => {
                // Use setTimeout to avoid promise rejection issues
                setTimeout(async () => {
                    try {
                        // @ts-ignore
                        if (typeof window.debugReload === 'function') {
                            // @ts-ignore
                            await window.debugReload();
                        }
                    } catch (error) {
                        // Silently handle the error - context is being recreated
                        console.log('Reload in progress...');
                    }
                }, 0);
            };

            // Hover effect
            btn.onmouseenter = () => {
                btn.style.background = 'rgba(204, 0, 0, 0.95)';
                btn.style.transform = 'scale(1.1)';
            };
            btn.onmouseleave = () => {
                btn.style.background = 'rgba(255, 68, 68, 0.9)';
                btn.style.transform = 'scale(1)';
            };

            // Wait for body to exist and append button
            const appendButton = () => {
                if (document.body) {
                    document.body.appendChild(btn);
                    return true;
                }
                return false;
            };

            // Try to append immediately, otherwise wait
            if (!appendButton()) {
                const checkBody = setInterval(() => {
                    if (appendButton()) {
                        clearInterval(checkBody);
                    }
                }, 10);
            }
        };

        // Create button when DOM is ready or immediately
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', createButton);
        } else {
            createButton();
        }
    });

    try {
        // Navigate directly to dashboard with pre-set session cookie
        console.log('Navigating to dashboard with session cookie...');
        await page.goto(baseUrl, { waitUntil: 'networkidle' });

        // Example tests
        console.log('Page title:', await page.title());
        console.log('Page loaded successfully');

        // Take a screenshot
        await page.screenshot({ path: 'screenshot.png' });
        console.log('Screenshot saved');

        // Inject the reload button directly now that page is loaded
        const injectButton = async () => {
            await page.evaluate(() => {
                // Remove existing button if present
                const existing = document.getElementById('playwright-reload-btn');
                if (existing) existing.remove();

                const btn = document.createElement('button');
                btn.id = 'playwright-reload-btn';
                btn.textContent = '🔄';
                btn.title = 'New Instance (Clear Cache & Reload)';
                Object.assign(btn.style, {
                    position: 'fixed',
                    top: '10px',
                    right: '10px',
                    zIndex: '99999',
                    width: '36px',
                    height: '36px',
                    padding: '0',
                    background: 'rgba(255, 68, 68, 0.9)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '50%',
                    cursor: 'pointer',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                    fontSize: '18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s ease'
                });

                btn.onclick = () => {
                    setTimeout(async () => {
                        try {
                            // @ts-ignore
                            if (typeof window.debugReload === 'function') {
                                // @ts-ignore
                                await window.debugReload();
                            }
                        } catch (error) {
                            console.log('Reload in progress...');
                        }
                    }, 0);
                };

                btn.onmouseenter = () => {
                    btn.style.background = 'rgba(204, 0, 0, 0.95)';
                    btn.style.transform = 'scale(1.1)';
                };
                btn.onmouseleave = () => {
                    btn.style.background = 'rgba(255, 68, 68, 0.9)';
                    btn.style.transform = 'scale(1)';
                };

                document.body.appendChild(btn);
            });
        };

        await injectButton();
        console.log('Reload button injected');

        // Re-inject button on page navigation (for SPAs)
        page.on('load', async () => {
            await page.waitForTimeout(500); // Wait a bit for SPA to settle
            await injectButton();
        });


        // Keyboard is enabled - you can interact with the page
        console.log('\n✓ Browser ready for interaction');
        console.log('✓ Keyboard input enabled');
        console.log('✓ Touch events enabled');
        console.log('\nYou can now interact with the page');

    } catch (error) {
        console.error('Test failed:', error);
    }
  };

  await startSession();
})();
