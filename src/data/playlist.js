// The songs in the player at the bottom left. Every song plays right inside the page
// (YouTube's own player, hidden, so it is only audio). No extension, no new tab.
//
// id = the part after "watch?v=" in a YouTube link. To add a song, paste a new line.
// A song without an id has no player: its button opens a YouTube search instead.
// If YouTube refuses to embed a video, the player says so and jumps to the next song.
//
// "checked" means the video page was opened and the channel was confirmed (the artist's own channel,
// the label, or the artist's Topic channel). Embedding cannot be checked outside a browser.
export const playlist = [
  // Starts with English motivation, then mixes Eminem, Seedhe Maut, Talha Anjum, Karan Aujla, Dhanda Nyoliwala,
  // Haryanvi, Hindi and Punjabi. "lang" is the chip shown in the list.
  { title: "Lose Yourself", artist: "Eminem", lang: "English", id: "7YuAzR2XVAM" }, // Eminem channel
  { title: "Namastute", artist: "Seedhe Maut", lang: "Hindi rap", id: "BAr-KBVnhfY" }, // Seedhe Maut VEVO
  { title: "Winning Speech", artist: "Karan Aujla, Mxrci", lang: "Punjabi", id: "vsWxs1tuwDk" }, // Karan Aujla channel
  { title: "Rubicon", artist: "Dhanda Nyoliwala", lang: "Haryanvi", id: "GT0rV3pV2fA" }, // FarArmy official video
  { title: "Eye of the Tiger", artist: "Survivor", lang: "English", id: "btPJPFnesV4" },
  { title: "Always On Time", artist: "Talha Anjum", lang: "Urdu rap", id: "5xf54u-2-CY" }, // Talha Anjum channel
  { title: "Attitude", artist: "Masoom Sharma", lang: "Haryanvi", id: "WEjoo6gDbJ8" }, // T-Series Haryanvi
  { title: "Zinda", artist: "Siddharth Mahadevan", lang: "Hindi", id: "fP6MNznzVcQ" }, // SonyMusicIndiaVEVO
  { title: "Hausla", artist: "Seedhe Maut", lang: "Hindi rap", id: "dm2RHGYRtas" }, // Seedhe Maut channel
  { title: "Legend", artist: "Sidhu Moose Wala", lang: "Punjabi", id: "ISsYCsbyo_A" }, // Sidhu Moose Wala channel
  { title: "Not Afraid", artist: "Eminem", lang: "English", id: "j5-yKhDd64s" },
  { title: "Goodfellas", artist: "Talha Anjum", lang: "Urdu rap", id: "IdAI7VNF2ao" },
  { title: "No Favours", artist: "Dhanda Nyoliwala", lang: "Haryanvi", id: "aFssZKYEB2Q" },
  { title: "Lakshya", artist: "Shankar Ehsaan Loy", lang: "Hindi", id: "8DMF0U6xV78" }, // SonyMusicIndiaVEVO
  { title: "Nanchaku", artist: "Seedhe Maut ft. MC STAN", lang: "Hindi rap", id: "3beb3HXqCms" }, // Seedhe Maut channel
  { title: "Admirin' You", artist: "Karan Aujla", lang: "Punjabi", id: "k85UB5b6pJU" }, // Karan Aujla channel
  { title: "Believer", artist: "Imagine Dragons", lang: "English", id: "7wtfhZwyrcc" },
  { title: "Sar Utha", artist: "Seedhe Maut, Zero Chill", lang: "Hindi rap", id: "P7Q1OnVUebE" },
  { title: "Hawa Aney De", artist: "Talha Anjum", lang: "Urdu rap", id: "tX5Frxt9U98" },
  { title: "Kath Lagda", artist: "Navaan Sandhu ft. Dhanda Nyoliwala", lang: "Haryanvi", id: "nMozMETeCyw" }, // Navaan Sandhu channel
  { title: "Champions", artist: "Seedhe Maut ft. Rawal", lang: "Hindi rap", id: "WGlu7qJCOIk" },
  { title: "Kar Har Maidaan Fateh", artist: "Sukhwinder Singh, Shreya Ghoshal", lang: "Hindi", id: "TDF_KVcC4Qg" },
  { title: "Born To Shine", artist: "Diljit Dosanjh", lang: "Punjabi", id: "yaS2uIZpCM0" }, // Diljit Dosanjh channel
  { title: "Ha Ha Ha", artist: "Dhanda Nyoliwala", lang: "Haryanvi", id: "Lvz8V-_0ds4" },
  { title: "Bateu Haryane Te", artist: "Masoom Sharma", lang: "Haryanvi", id: "NIG6vl057iw" }, // RJ Desi Records
  { title: "Hustlin'", artist: "Rick Ross", lang: "English", id: "JU9TouRnO84" }, // Rick Ross channel
];
