export const platformCategories = {
  youtube: [{slug:'youtube-shorts',name:'YouTube Shorts'},{slug:'youtube-long-videos',name:'YouTube Long Videos'}],
  instagram: [{slug:'instagram-gaming-highlights',name:'Gaming Highlights'},{slug:'instagram-reels-content',name:'Reels Content'},{slug:'instagram-gameplay',name:'Gameplay'},{slug:'instagram-cinematic-edits',name:'Cinematic Edits'},{slug:'instagram-tutorials',name:'Tutorials'},{slug:'instagram-other-gaming-content',name:'Other Gaming Content'}],
} as const;
export const categories=[...platformCategories.youtube,...platformCategories.instagram];
