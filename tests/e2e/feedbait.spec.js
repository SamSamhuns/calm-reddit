// Feed bait and the block list: their posts are left out of feeds, on stub feeds shaped like Reddit's.
const { test, expect, openReddit, blockedReason } = require('../fixtures');

const post = (sub, id) =>
  `<article><shreddit-post id="t3_${id}" permalink="/r/${sub}/comments/${id}/x/"><a href="/r/${sub}/comments/${id}/x/">r/${sub} post</a></shreddit-post></article><hr>`;
// r/funny and r/WTF are feed bait, r/homelab is not.
const FEED = post('funny', 'a') + post('homelab', 'b') + post('WTF', 'c') + post('homelab', 'd');

const serve = (page, path) => page.route(`https://www.reddit.com${path}`, (route) => route.fulfill({
  contentType: 'text/html',
  body: `<!doctype html><title>Reddit</title><main><shreddit-feed>${FEED}</shreddit-feed></main>`,
}));
const visiblePosts = (page) => page.locator('shreddit-post:visible a');

test('feed-bait posts are left out of Home', async ({ page }) => {
  await serve(page, '/');
  await openReddit(page, '/');
  await expect(visiblePosts(page)).toHaveText(['r/homelab post', 'r/homelab post']);
});

test("a feed-bait subreddit's page is blocked, but its posts open from a link", async ({ page }) => {
  await openReddit(page, '/r/AskReddit/');
  await expect.poll(() => blockedReason(page)).toContain('r/askreddit is on the feed-bait list');
  await openReddit(page, '/r/AskReddit/comments/abc123/x/');
  await expect.poll(() => blockedReason(page)).toBeNull();
});

test('with the setting off, every post shows', async ({ page, setSettings }) => {
  await setSettings({ hideFeedBait: false });
  await serve(page, '/');
  await openReddit(page, '/');
  await expect(visiblePosts(page)).toHaveCount(4);
});

test('posts from your block list are left out too', async ({ page, setSettings }) => {
  await setSettings({ hideFeedBait: false, subredditMode: 'block', subreddits: ['homelab'] });
  await serve(page, '/');
  await openReddit(page, '/');
  await expect(visiblePosts(page)).toHaveText(['r/funny post', 'r/WTF post']);
});

test('turning the setting off in an open tab shows the posts again', async ({ page, setSettings }) => {
  await serve(page, '/');
  await openReddit(page, '/');
  await expect(visiblePosts(page)).toHaveCount(2);
  await setSettings({ hideFeedBait: false });
  await expect(visiblePosts(page)).toHaveCount(4);
});
