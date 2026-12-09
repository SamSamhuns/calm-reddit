// Unit tests for src/blocking.js. The extension scripts are plain browser scripts (no modules),
// so they're evaluated in a sandbox, the same way Chrome loads them into a content script.
const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const sandbox = { URL };
vm.createContext(sandbox);
for (const file of ['src/settings.js', 'src/feedbait.js', 'src/blocking.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../..', file), 'utf8'), sandbox, { filename: file });
}
const { calmBlockReason, calmParseSubreddits, calmPageType, calmPostId, calmIsCommentLink, calmSubreddit, calmHiddenSubreddits } = sandbox;
const DEFAULTS = vm.runInContext('CALM_DEFAULTS', sandbox);
const FEED_BAIT = vm.runInContext('CALM_FEED_BAIT', sandbox);

const R = 'https://www.reddit.com';
const reason = (url, overrides = {}, options) => calmBlockReason(url, { ...DEFAULTS, ...overrides }, options);

test.describe('calmBlockReason', () => {
  test('blocks nothing by default', () => {
    for (const url of ['/', '/r/popular/', '/r/all', '/explore', '/search/?q=x', '/user/spez/', '/r/cats/', '/notifications']) {
      expect(reason(R + url), url).toBe('');
    }
  });

  test('blocks nothing when Calm Reddit is off', () => {
    expect(reason(`${R}/`, { enabled: false, blockHome: true })).toBe('');
  });

  test('Home feed, including sort orders', () => {
    for (const url of ['/', '/best/', '/new', '/top/?t=day', '/home']) {
      expect(reason(R + url, { blockHome: true }), url).toContain('Home');
    }
    expect(reason(`${R}/r/cats/`, { blockHome: true })).toBe('');
  });

  test('Popular & All, Explore, Notifications', () => {
    expect(reason(`${R}/r/popular/`, { blockPopular: true })).toContain('r/popular');
    expect(reason(`${R}/r/all/top/`, { blockPopular: true })).toContain('r/all');
    expect(reason(`${R}/explore/`, { blockExplore: true })).toContain('Explore');
    expect(reason(`${R}/notifications`, { blockNotifications: true })).toContain('Notifications');
    expect(reason('https://old.reddit.com/message/inbox/', { blockNotifications: true })).toContain('Notifications');
  });

  test('search, including search inside a subreddit', () => {
    expect(reason(`${R}/search/?q=cats`, { blockSearch: true })).toContain('Search');
    expect(reason(`${R}/r/cats/search/?q=cats`, { blockSearch: true })).toContain('Search');
  });

  test('profiles: other people only, and their posts stay reachable', () => {
    expect(reason(`${R}/user/spez/`, { blockProfiles: true })).toContain('profiles');
    expect(reason(`${R}/u/spez`, { blockProfiles: true })).toContain('profiles');
    expect(reason(`${R}/user/spez/`, { blockProfiles: true }, { ownProfile: true })).toBe('');
    expect(reason(`${R}/user/spez/comments/abc123/title/`, { blockProfiles: true })).toBe('');
  });

  test('subreddit feeds: posts stay reachable', () => {
    expect(reason(`${R}/r/cats/`, { blockSubreddits: true })).toContain('Subreddit feeds');
    expect(reason(`${R}/r/cats/top/?t=week`, { blockSubreddits: true })).toContain('Subreddit feeds');
    expect(reason(`${R}/r/cats/comments/abc123/cute_dog/`, { blockSubreddits: true })).toBe('');
  });

  test('block list covers everything inside the subreddit, ignoring case', () => {
    const s = { subredditMode: 'block', subreddits: ['cats'] };
    expect(reason(`${R}/r/CATS/`, s)).toBe('r/cats is on your block list.');
    expect(reason(`${R}/r/cats/comments/abc123/x/`, s)).toContain('block list');
    expect(reason(`${R}/r/cats/search/?q=x`, s)).toContain('block list');
    expect(reason(`${R}/r/gaming/`, s)).toBe('');
  });

  test('allow list blocks every other subreddit but leaves the rest of Reddit to the page rules', () => {
    const s = { subredditMode: 'allow', subreddits: ['cats'] };
    expect(reason(`${R}/r/cats/`, s)).toBe('');
    expect(reason(`${R}/r/gaming/comments/abc123/x/`, s)).toBe("r/gaming isn't on your allow list.");
    expect(reason(`${R}/r/popular/`, s)).toBe('');
    expect(reason(`${R}/`, s)).toBe('');
  });

  test('a list that is not in use does nothing', () => {
    expect(reason(`${R}/r/cats/`, { subredditMode: 'off', subreddits: ['cats'] })).toBe('');
  });
});

test.describe('calmPageType', () => {
  test('tells the kind of page from its address', () => {
    for (const [path, type] of [
      ['/', 'home'], ['/best/', 'home'], ['/home', 'home'],
      ['/r/popular/', 'popular'], ['/r/all/top/', 'all'], ['/explore/', 'explore'], ['/notifications', 'notifications'],
      ['/r/cats/comments/abc123/cute_dog/', 'post'], ['/user/spez/comments/abc123/x/', 'post'],
      ['/search/', 'search'], ['/r/cats/search/', 'search'],
      ['/r/cats/', 'subreddit'], ['/r/cats/wiki/', 'subreddit'], ['/user/spez/', 'profile'], ['/u/spez', 'profile'],
      ['/settings/', 'other'],
    ]) {
      expect(calmPageType(path), path).toBe(type);
    }
  });
});

test.describe('posts and comments', () => {
  test('calmPostId finds the post in an address', () => {
    expect(calmPostId('/r/cats/comments/abc123/cute_dog/')).toBe('abc123');
    expect(calmPostId('/r/cats/')).toBe('');
  });

  test('calmIsCommentLink tells a link to one comment from a link to the post', () => {
    expect(calmIsCommentLink('/r/cats/comments/abc123/cute_dog/')).toBe(false);
    expect(calmIsCommentLink('/r/cats/comments/abc123/cute_dog/def456/')).toBe(true);
    expect(calmIsCommentLink('/r/cats/comments/abc123/comment/def456/')).toBe(true);
    expect(calmIsCommentLink('/r/cats/comments/abc123/cute_dog/', '?context=3')).toBe(true);
  });
});

test.describe('calmParseSubreddits', () => {
  test('accepts commas, spaces, new lines and r/ prefixes', () => {
    expect([...calmParseSubreddits('r/AskReddit, /r/news/\nhomelab  cats')]).toEqual(['askreddit', 'news', 'homelab', 'cats']);
  });

  test('drops duplicates and invalid names', () => {
    expect([...calmParseSubreddits('cats, CATS, x, not-valid, ' + 'a'.repeat(22))]).toEqual(['cats']);
    expect([...calmParseSubreddits('')]).toEqual([]);
  });
});

test.describe('calmSubreddit', () => {
  test('finds the subreddit in an address, lowercase', () => {
    expect(calmSubreddit('/r/CATS/comments/abc123/x/')).toBe('cats');
    expect(calmSubreddit('/r/pics+funny/')).toBe('pics+funny');
    expect(calmSubreddit('/user/spez/')).toBe('');
    expect(calmSubreddit('/')).toBe('');
  });
});

test.describe('feed bait', () => {
  const names = Object.values(FEED_BAIT).flat();
  const hidden = (overrides = {}) => [...calmHiddenSubreddits({ ...DEFAULTS, ...overrides })];

  test('every name in the list is a valid subreddit name, listed once', () => {
    expect([...calmParseSubreddits(names.join(' '))]).toHaveLength(names.length);
  });

  test('is hidden by default, and only while Calm Reddit and the setting are on', () => {
    expect(hidden()).toEqual(expect.arrayContaining(['funny', 'pics', 'wtf', 'interesting', 'mildlyinfuriating']));
    expect(hidden()).toHaveLength(names.length);
    expect(hidden({ hideFeedBait: false })).toEqual([]);
    expect(hidden({ enabled: false })).toEqual([]);
  });

  test('your block list is hidden too, also with feed bait off', () => {
    expect(hidden({ hideFeedBait: false, subredditMode: 'block', subreddits: ['homelab'] })).toEqual(['homelab']);
    expect(hidden({ subredditMode: 'block', subreddits: ['homelab'] })).toContain('homelab');
    expect(hidden({ hideFeedBait: false, subredditMode: 'off', subreddits: ['homelab'] })).toEqual([]);
  });

  test('a subreddit on your allow list is never feed bait', () => {
    const list = hidden({ subredditMode: 'allow', subreddits: ['pics', 'homelab'] });
    expect(list).not.toContain('pics');
    expect(list).toContain('funny');
    expect(list).not.toContain('homelab');
  });
});

test.describe('feed-bait pages', () => {
  test('are blocked, also inside the subreddit, ignoring case', () => {
    expect(reason(`${R}/r/AskReddit/`)).toBe('r/askreddit is on the feed-bait list. Posts you open from a link still work.');
    expect(reason(`${R}/r/todayilearned/top/?t=day`)).toContain('feed-bait');
    expect(reason(`${R}/r/pics/search/?q=x`)).toContain('feed-bait');
  });

  test('their posts still open from a link', () => {
    expect(reason(`${R}/r/AskReddit/comments/abc123/x/`)).toBe('');
    expect(reason(`${R}/r/pics/comments/abc123/x/def456/`)).toBe('');
  });

  test('open while the setting is off, or when you allow them', () => {
    expect(reason(`${R}/r/AskReddit/`, { hideFeedBait: false })).toBe('');
    expect(reason(`${R}/r/AskReddit/`, { subredditMode: 'allow', subreddits: ['askreddit'] })).toBe('');
    expect(reason(`${R}/r/AskReddit/`, { enabled: false })).toBe('');
  });

  test('your block list keeps its own message', () => {
    expect(reason(`${R}/r/pics/`, { subredditMode: 'block', subreddits: ['pics'] })).toBe('r/pics is on your block list.');
  });
});
