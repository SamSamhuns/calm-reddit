/*
 * Calm Reddit: feed-bait subreddits. While "Hide feed-bait subreddits" is on, their posts are left out of your feeds
 * (Home, Popular, All and other subreddits' feeds) and their pages are blocked. A post opened from a link still works.
 *
 * What makes a subreddit feed bait: it fills the top of Home and r/popular with posts made for a quick reaction,
 * not for anything you came for: viral clips and pictures (the Instagram and TikTok kind), memes, fails and shock,
 * dunking and rage bait, drama stories that ask you to judge strangers, and endless questions and trivia.
 *
 * Names are written as Reddit shows them; case doesn't matter. Edit freely: the popup shows this list.
 * A subreddit on your allow list is never hidden.
 */
const CALM_FEED_BAIT = Object.freeze({
  'Viral pictures and videos': [
    'pics', 'gifs', 'videos', 'interestingasfuck', 'interesting', 'Damnthatsinteresting', 'mildlyinteresting',
    'BeAmazed', 'nextfuckinglevel', 'oddlysatisfying', 'Satisfyingasfuck', 'toptalent', 'Unexpected', 'ThatsInsane',
    'CrazyFuckingVideos', 'TikTokCringe', 'Cringetopia', 'ContagiousLaughter', 'PraiseTheCameraMan',
    'maybemaybemaybe', 'nonononoyes', 'yesyesyesyesno', 'OldSchoolCool', 'natureisfuckinglit', 'SipsTea',
  ],
  'Memes and joke pictures': [
    'funny', 'memes', 'dankmemes', 'me_irl', 'meirl', '2meirl4meirl', 'wholesomememes', 'AdviceAnimals', 'shitposting',
    'comedyheaven', 'terriblefacebookmemes', '196', 'whenthe', 'HistoryMemes', 'PeterExplainsTheJoke', 'explainitpeter',
    'cursedcomments', 'blursedimages', 'cursedimages', 'hmmm', 'HolUp', 'BrandNewSentence', 'teenagers',
    'Funnymemes', 'meme', 'tumblr', 'CuratedTumblr',
  ],
  'Cute animals and feel-good clips': [
    'aww', 'Eyebleach', 'AnimalsBeingDerps', 'AnimalsBeingJerks', 'AnimalsBeingBros', 'rarepuppers', 'MadeMeSmile',
    'HumansBeingBros',
  ],
  'Fails and shock': [
    'WTF', 'Whatcouldgowrong', 'WatchPeopleDieInside', 'instant_regret', 'therewasanattempt', 'Wellthatsucks',
    'KidsAreFuckingStupid', 'IdiotsInCars', 'AbruptChaos', 'WinStupidPrizes', 'PublicFreakout',
    'ActualPublicFreakouts', 'iamatotalpieceofshit', 'trashy',
  ],
  'Rage bait and dunking': [
    'mildlyinfuriating', 'facepalm', 'LeopardsAteMyFace', 'clevercomebacks', 'MurderedByWords', 'WhitePeopleTwitter',
    'BlackPeopleTwitter', 'insanepeoplefacebook', 'LinkedInLunatics', 'confidentlyincorrect', 'agedlikemilk',
    'iamverysmart', 'SelfAwarewolves', 'byebyejob', 'ChoosingBeggars', 'entitledparents', 'NoahGetTheBoat',
    'unpopularopinion',
  ],
  'Drama and judging strangers': [
    'AmItheAsshole', 'AITAH', 'AmIOverreacting', 'BestofRedditorUpdates', 'TwoHotTakes',
  ],
  'Endless questions and trivia': [
    'AskReddit', 'todayilearned',
  ],
});
