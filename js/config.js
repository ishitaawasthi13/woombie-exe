/* =====================================================================
   WOOMBIE.EXE — central configuration
   ---------------------------------------------------------------------
   Every piece of personal content lives in this file. Edit freely;
   no other file needs to change.

   PLACEHOLDERS you can use inside any string:
     {name}              recipient.name                     -> Bhaiya
     {age}               recipient.age                      -> 29
     {ageOrdinal}        age with suffix                    -> 29th
     {ageDifference}     recipient.ageDifference            -> 8
     {ageDifferenceWord} same, spelled out (up to 20)       -> eight
     {version}           project.version                    -> 29.0
     {title}             project.title                      -> WOOMBIE.EXE
     {author}            project.author
     {nicknames}         all nicknames as a sentence list   -> A, B, C, and D
     {nicknamesLead}     all nicknames except the last      -> A, B, C
     {nicknameCount}     number of nicknames                -> 4
     {nicknameCountWord} spelled out                        -> four
     {lastNickname}      final entry in the nicknames list  -> Woombie

   Prefix a placeholder with ^ to capitalise it: {^ageDifferenceWord}
   -> "Eight". Plain text is used as-is. Never put HTML in these strings.
   ===================================================================== */

const CONFIG = {

  recipient: {
    name: "Bhaiya",
    age: 29,
    relationship: "Elder brother",
    ageDifference: 8
  },

  project: {
    title: "WOOMBIE.EXE",
    // "{age}.0" keeps the version in step with the age automatically.
    // Replace with a fixed string such as "29.0" if you prefer.
    version: "{age}.0",
    author: "Ishita Awasthi",
    // Shown in the browser tab.
    documentTitle: "{title} — Release {version}"
  },

  // The last entry is the one that "stuck" (used in {lastNickname}).
  nicknames: ["Chota Baby", "Penguin", "Sloth", "Woombie"],

  music: {
    enabled: true,                              // start music automatically
    autoplay: true,                             // try on page load; if the browser blocks it, start on his first tap/click/key press
    file: "assets/audio/birthday-track.mp3",
    trackName: "A song for you",
    missingLabel: "Track unavailable",
    volume: 0.35                                // 0.0 to 1.0
  },

  ui: {
    skipHint: "Click or press any key to skip",
    sectionNames: ["Initialize", "Profile", "Beyond", "Uncommitted", "Deployed"],
    musicPlay: "Play music",
    musicPause: "Pause music",
    musicMute: "Mute",
    musicUnmute: "Unmute",
    terminalClose: "Close",
    terminalLabel: "Terminal",
    terminalPlaceholder: "type a command",
    versionText: "{title} v{version}",
    versionButtonLabel: "Release {version}"
  },

  /* ---------- 01 · Terminal ---------- */
  terminal: {
    meta: [
      { label: "Personal project", value: "001" },
      { label: "Release", value: "{version}" },
      { label: "Build status", value: "Ready" },
      { label: "Recipient", value: "{name}" }
    ],
    openingMessages: [
      "Initializing birthday environment...",
      "Loading personal configuration...",
      "Compiling appreciation...",
      "Checking sibling privileges...",
      "Build target identified: {name}",
      "All systems operational."
    ],
    heading: "Initialize birthday.exe",
    subheading: "Another year. Another build. A few things worth acknowledging.",
    button: "[ EXECUTE EXPERIENCE → ]",

    /* Hidden terminal (open it from the version label in the header,
       or press the ` key). */
    welcome: ["{title} shell — release {version}", "Type 'help' to list commands."],
    prompt: "woombie@{version}:~$",
    unknownCommand: "command not found: {command}. Type 'help'.",
    commands: {
      help: {
        description: "list available commands",
        output: null                      // null = generated from the commands below
      },
      whoami: {
        description: "identify the current user",
        output: ["A very annoying brother with an adorable sister"]
      },
      version: {
        description: "print the release version",
        output: ["{version} — Still irritating"]
      },
      status: {
        description: "check system status",
        output: ["Operational.", "Occasionally unavailable for sibling queries."]
      },
      secret: {
        description: "reveal something",
        output: null                      // null = uses secretMessage below
      },
      genius: {
        description: "inspect the core",
        output: ["Always knows what's written in books before even looking at the page. Genius core."]
      },
      clear: {
        description: "clear the terminal",
        output: []
      }
    },
    secretMessage: "Pretending your music taste is better than mine, haha"
  },

  /* ---------- 02 · System profile ---------- */
  profile: {
    heading: "A system worth appreciating.",
    specs: [
      { label: "Project", value: "{name}" },
      { label: "Classification", value: "Meri Saas" },
      { label: "Release", value: "{version}" },
      { label: "Status", value: "Decreasing अड़ंगा Levels" },
      { label: "Build philosophy", value: "Lives a life with good principles" },
      { label: "Uptime", value: "{age} years and counting." }
    ],
    attributesHeading: "Core attributes",
    checksLabel: "checks passed",          // live counter next to "Core attributes"
    attributes: [
      { title: "Problem solver",     text: "Not everyone sees a problem as an opportunity to understand something better." },
      { title: "Consistent",         text: "Delivers the finest quality work." },
      { title: "Curious",            text: "The best engineers never stop asking why and you are exactly the same." },
      { title: "Execution",          text: "Teaches that ideas are good, but building them is better." },
      { title: "Studious",           text: "Always a good kid." },
      { title: "Continuous learner", text: "Always finding problems worth understanding." }
    ]
  },

  /* ---------- 03 · Beyond the code ---------- */
  personalMessages: {
    heading: "Beyond the code.",
    // "note" is the small margin annotation next to each statement.
    items: [
      { text: "{^ageDifferenceWord} years ahead of me. Quite literally.",
        note: "age_delta = +{ageDifference}y" },
      { text: "Bhai, by the time I get around to figuring something out, you've usually already figured out three different ways to do it.",
        note: "solutions_found_first = 3" },
      { text: "Growing up with someone I can look up to has its advantages, even if I don't admit that very often.",
        note: "admitted_aloud = rarely" },
      { text: "And despite all the technical expertise you have, for me you still are my cute little brother who has to deal with the shaitan me who you call chota baby, penguin, sloth, woombieee and more hehehe",
        note: "aliases = infinitely many" }
    ]
  },

  /* ---------- 04 · Uncommitted changes + letter ---------- */
  commit: {
    heading: "There's something I haven't committed yet.",
    meta: [
      { label: "Branch", value: "birthday/appreciation" },
      { label: "Status", value: "Uncommitted" },
      { label: "Changes", value: "01 personal message" },
      { label: "Author", value: "Don Ishita" }
    ],
    diffFile: "letter.md",
    diffAdded: "+1 −0",
    diffPreview: "Happy {ageOrdinal} Birthday, {name}.",
    diffHiddenLines: 8,
    button: "[ REVIEW PENDING CHANGES ]",
    letterMeta: "birthday/appreciation · 1 file changed",
    deployButton: "[ COMMIT AND DEPLOY → ]"
  },

  letter: {
    heading: "Happy {ageOrdinal} Birthday, {name}.",
    content: [
      "I know you're someone who can get pretty much anything you want for yourself, so finding a gift that makes sense to you is very difficult.",
      "I couldn't really compete with that, so I decided to build something instead. I know it's not as good as it could be but I hope you like it.",
      "This is a relatively small thing, but I wanted to make something that was actually made for you.",
      "I've always admired how good you are at what you do and how seriously you take the things you're passionate about. Yeah I don't say it but you truly are a role model and I got so freaking lucky to have you.",
      "Being {ageDifferenceWord} years younger means I've had the privilege of watching you figure things out before I even get there myself. That's the most beautiful yet sour feeling that you had to do everything on your own.",
      "I might not say it often, but I'm genuinely proud of you, and I always will be.",
      "I hope you keep finding success wherever you go and get to do what you really enjoy. I'll always stand by you no matter what.",
      "And regardless of how many versions either of us releases, you'll always have your little girl cheering for you, cause for bhaiya there was a world with no ishita in it but ishita only knows a world with bhaiya in it.",
      "Thanks for making me capable enough to take decisions, to put up my points, to think rationally, to catch \"the fish\" and be independent. Thanks for giving me the life I have today, I'll forever be grateful and keep grinding to maintain and make it better.",
      "P.S. \"Laxman is never leaving your side ever\"",
      "Happy Birthday, {name}."
    ],
    signature: "— forever your little sister (and ghar ki badi beti).\ni love you"
  },

  /* ---------- 05 · Final deployment ---------- */
  ending: {
    buildLog: ["Build successful.", "Tests passed.", "Status: all systems go."],
    heading: ["Another year.", "More things to build."],
    birthdayLine: "Happy {ageOrdinal} birthday, {name}.",
    message:
      "Keep building things that matter. Keep getting better at what you do. And remember that someone {ageDifferenceWord} years behind you is watching, learning, and always rooting for you.",
    footer: ["Built with appreciation.", "Authored by {author}."],
    restartButton: "[ RESTART EXPERIENCE ]"
  }
};
