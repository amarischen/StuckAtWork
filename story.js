/*
 * ============================================================
 *  STORY FILE
 * ============================================================
 * Hotspot positions (x, y, w, h) are PERCENT of the room view (0–100).
 *
 * Conditions (used in `when`, `showIf`):
 *   { has: 'item' }   { flag: 'x' }   { notFlag: 'x' }
 *   Each can be a string or an array; all parts must be true.
 *
 * Actions (used in `do`, intro, onEnter) — a list, run top to bottom:
 *   { say: 'text' }                          short line in the message bar
 *   { talk: 'charId', lines: [...] }         dialogue; a line is a string (spoken by talk)
 *                                            or { who: 'player' | 'charId', text: '...' }
 *   { lines: [...] }                         no talk = narrator (italic, no portrait)
 *   { pose: { YZ: 'evil' } }                 change a character's look from now on
 *   { give: 'item' }   { remove: 'item' }    inventory
 *   { set: 'flag' }    { unset: 'flag' }     remember things
 *   { scare: { text, image, sound } }        jump scare
 *   { code: { prompt, answer, success, fail } }                   keypad with one answer
 *   { code: { prompt, options: [{ answer, when?, do }], fail } }  keypad with several answers
 *                                            (case, spaces and dashes are ignored)
 *   { popup: { title, text, link: { text, url } } }   window with a Close button
 *   { checkpoint: true }                     save this moment; endings offer "go back" to it
 *   { end: { id, title, text } }             ending screen; id = one of `endings` below
 *
 *   `use: 'item'` means the player selected that inventory item and clicked here.
 *   Items with interactions do something when clicked instead of being selected.
 */

const GIFT_CARD_URL = 'https://youtu.be/dQw4w9WgXcQ';

// Endings
const COLD_SWEAT = [
  { lines: ['With a hand on each side, you push. The door creaks and gives way.'] },
  { end: {
    id: 'coldSweat',
    title: 'COLD SWEAT',
    text: 'You jolt awake, drenched in cold sweat.\n\nDid you really need that high five?\n\nHappy birthday!',
  } },
];

const NEVER_WAKES_UP = [
    { pose: { YZ: 'evil' } },
    { talk: 'YZ', lines: ['You really thought that would work on me?'] },
    { scare: { text: 'Adios!' } },
    { lines: ['Her laughter eachoes in your brain.'] },
    { end: {
        id: 'neverWake',
        title: 'NEVER WAKES UP',
        text: 'The hallway lights flickered out one by one.\n\nYou never wake up.\n\n Happy birthday!',
    } },
];

const EXAM_TIME = [
    { remove: 'chicken' },
    { unset: 'evilYZ' },
    { pose: { YZ: 'yipee' } },
    { talk: 'YZ', lines: [
                { who: 'player', text: 'You\'re not you when you\'re hungry.' },
                'Aiya, holy chicken! Beautiful. I feel like a new person.',
                { who: 'player', text: 'Mad no longer?' },
                'Yeah. Say, let me do something for you.'
              ] },
    { lines: ['She holds the door for you. You slip through into the light...'] },
    { end: {
        id: 'examTime',
        title: 'EXAM TIME',
        text: 'It\'s Wednesday 5:00 pm. Your alarm is ringing.\n\nHappy birthday!',
    } },
];

const MONSTER = [
    { talk: 'YZ', lines: ['What is that?'] },
    { pose: { YZ: 'dead' } },
    { scare: { text: 'You strike Yi Lu down.', image: 'assets/charYZ_dead.png', sound: 'assets/sounds/short.mp3' } },
    { set: 'yzDead' },
    { end: {
        id: 'monster',
        title: 'MONSTER',
        text: 'You killed the evil in the shape of your friend.\n\nWhy do you feel like you could\'ve saved her?\n\nHappy birthday!',
    } },
];

// ============================================================

window.STORY = {
  title: 'ESCAPE DETKIN',
  startRoom: 'office',
  inventorySlots: 10,

  // Background music: loops forever, starts when the player clicks Begin
  music: 'assets/sounds/ambient.mp3',
  musicVolume: 0.4,                    // 0 = silent, 1 = full volume

  // The endings (order = order on the tracker)
  endings: [
    { id: 'neverWake', title: 'Never Wakes Up' },
    { id: 'coldSweat', title: 'Cold Sweat' },
    { id: 'examTime',  title: 'Exam Time' },
    { id: 'monster',   title: 'Monster' },
  ],
  checkpointButton: '↺ Go back to when Yi Lu handed you the knife.',
  checkpointText: 'You find yourself back in the hallway, knife in hand...',

  // Characters
  player: { name: 'You', image: 'assets/mainSleep.png' },

  characters: {
    AC: {
      name: 'Dream Amaris',
      poses: {
        default:  'assets/charAC_default.JPG',
        confused: 'assets/charAC_confused.JPG',
        disgust:  'assets/charAC_disgust.png',
      },
      pose: 'default',
    },
    YZ: {
      name: 'Dream Yi Lu',
      poses: {
        default: 'assets/charYZ_default.png',
        sad:     'assets/charYZ_sad.png',
        yipee:   'assets/charYZ_yipee.png',
        evil:    'assets/charYZ_evil.png',
        dead:    'assets/charYZ_dead.png',
      },
      pose: 'default',
    },
    alex:     { name: 'Alex (on the phone)',         icon: '📞' },
    freshman: { name: 'Freshman (on the phone)',     icon: '📞' },
    buck:     { name: 'Evan Buckley (recording)',    icon: '📞' },
  },

  items: {
    noteYellow: { name: 'Second note',      icon: '🏷', desc: 'Scrawled: "##TEA". The first half is smudged.' },
    noteOrange: { name: 'First note',       icon: '🏷', desc: 'Scrawled: "HEY##". The second half is smudged.' },
    fullNote:   { name: 'Full note',        icon: '📜', desc: 'Scrawled: "HEY10TEA".' },
    PennID:     { name: 'Yucky Penn ID',    icon: '🟥', desc: 'Drenched in red liquid. You can\'t distinguish the person on it.' },
    cleanID:    { name: 'Clean Penn ID',    icon: '🪪', desc: 'The identification photo shows a young man.' },
    bible:      { name: 'Kindle',           icon: '🌅', desc: 'The new testament is loaded. Who\'s religious like that?' },
    cake:       { name: 'Raspberry cake',   icon: '🍰', desc: 'Tastes like twenty-one.' },
    JST:        { name: '2mm JST wires',    icon: '🪢', desc: 'Tangled. Yi Lu wants these somewhere.' },
    bobbyPin:   { name: 'Hair pin',         icon: '📎', desc: 'Small and metallic.' },
    hand:       { name: 'Severed hand',     icon: '🖐️', desc: 'Found in a box. It\'s calloused from holding a camera, perhaps.' },
    wipe:       { name: 'Wipe',             icon: '🧻', desc: 'Regular ol\' paper towels.' },
    knife:      { name: 'Knife',            icon: '🗡️', desc: 'Perfectly sharp and reeks of rust.' },
    hand2:      { name: 'Amaris\'s hand',   icon: '🤚', desc: 'Still warm. You try not to think about it.' },
    chicken:    { name: 'Chicken',          icon: '🍗', desc: 'Divinely fried. Either from Vivi\'s or McDonald\'s.' },
    battery:    { name: 'Battery',          icon: '🔋', desc: 'Powerful stuff.' },
    kindle:     { name: 'Kindle',           icon: '🔲', desc: 'An e-ink display. It\'s dead.' },
    arm:        { name: 'Sentient arm',     icon: '💪', desc: 'Generated from a ritual. It lacks an identity.' },
    arm2:       { name: 'Identified arm',   icon: '💪🏽', desc: 'Josh\'s arm, in magical form. It is hungry for power first, revenge second.' },
    arm3:       { name: 'Electric arm',     icon: '🦾', desc: 'Pumped and seaking revenge. It kills only evil.'},

    contacts:   { name: 'Contacts',         icon: '📓', desc: 'A list of phone numbers.',
                interactions: [{ do: [{ popup: { title: 'Contacts', text: 'Alex: 206\nFreshie: 555\nBuck: 118' } }] }]},

    phone:      { name: 'Phone',            icon: '📱', desc: 'You can call someone with this.',
      interactions: [
        // Clicking the phone always opens the keypad (also after the gift card)
        { do: [{ code: {
          prompt: 'Who do you want to call?',
          options: [
            // HeyTea: can be dialed again any time to see the link
            { answer: 'HEY10TEA', do: [
              { set: 'giftClaimed' },
              { popup: {
                title: 'HAPPY BIRTHDAY!',
                text: 'I got you a HeyTea gift card. I promise it is not a scam.',
                link: { text: '🎁 Claim your gift card 🎁', url: GIFT_CARD_URL },
              } },
              { say: "You felt that something has triggered."}
            ] },

            // Alex, first call: orders the restock -> delivery appears in the hallway
            { answer: '206', when: { notFlag: 'alexCalled' }, do: [
              { talk: 'alex', lines: [
                'Yo, Alex here.',
                { who: 'player', text: 'The Arduino drawer is empty. You need to restock.' },
                'Oh shoot, my bad. I\'ll deliver some to the hallway right now.',
              ] },
              { set: 'alexCalled' },
            ] },
            // Alex, every call after that
            { answer: '206', do: [
              { talk: 'alex', lines: ['Bro, I already delivered it. Check the station tables.'] },
            ] },

            // Freshman: hangs up
            { answer: '555', do: [
              { talk: 'freshman', lines: ['Hello?'] },
              { talk: 'player', lines: ['Hey, the drawers in the office need cleaning up.'] },
              { lines: ['*Click.*', 'They hung up.'] },
            ] },
            // buck
            { answer: '118', do: [
              { talk: 'player', lines: ['Who is this?'] },
              { talk: 'buck', lines: [
                "This is a voice recording that we have discovered a mysterious ritual that combines two objects, with one of the objects being a human body part and the other being a weapon.",
                'An item is said to be produced from the ritual. Investigations are being done on the ritual products. Ending recording.'] 
              },
              { lines: ['Perhaps you could use that information with the materials at hand.']}] },
          ],
          fail: [{ say: 'The number you have dialed is not in service.' }],
        } }] },
      ],
    },
  },

  // Combining two inventory items
  combos: [
    { a: 'noteYellow', b: 'noteOrange', do: [{ remove: ['noteYellow', 'noteOrange'] }, { give: 'fullNote' }] },
    { a: 'PennID',     b: 'wipe',       do: [{ remove: ['PennID', 'wipe'] }, { give: 'cleanID' }] },
    { a: 'battery',    b: 'kindle',     do: [{ remove: ['battery', 'kindle'] }, { give: 'bible' }] },
    { a: 'hand',       b: 'knife',      do: [{ remove: ['hand', 'knife'] }, { give: 'arm' }] },
    { a: 'arm',        b: 'cleanID',    do: [{ remove: ['arm', 'cleanID'] }, { give: 'arm2' }] },
    { a: 'arm2',       b: 'battery',    do: [{ remove: ['arm2', 'battery'] }, { give: 'arm3' }] },
  ],

  // Plays once, when the player clicks Begin
  intro: [
    { lines: [
      'You\'re dreaming, but you can\'t wake up. It seems like you need to escape Detkin to wake up.',
      'Maybe the staff here can help.',
    ] },
    { talk: 'player', lines: ['Bruh. I need to hurry up and study for 580...'] },
  ],

  rooms: {
    // ------------------------------------------------------------
    office: {
      name: 'Detkin Staff Office',
      image: 'assets/office.jpg',
      exits: [
        { dir: 'right', to: 'hallway'},
      ],
      hotspots: [
        {
          id: 'yellow drawer', icon: '🟨',
          x: 15, y: 60, w: 10, h: 10,
          interactions: [
            {when: { flag: 'noteYellowTaken' }, do: [
                { say: 'What a mess!' }
            ] },
            { when: { flag: 'drawerYellow_Open' }, do: [
                { set: 'noteYellowTaken' },
                { give: 'noteYellow' },
            ] },
            { use: 'bobbyPin', do: [
              { remove: 'bobbyPin' },
              { scare: { text: 'Everything fell out...', sound: 'assets/sounds/short.mp3' } },
              { set: 'drawerYellow_Open' },
              { say: 'Amongst the scattered SD cards is a partial note.' },
            ] },
            { do: [{ say: 'It\'s jammed. You need something to crack it open.' }] },
          ],
        },
        {
          id: 'orange drawer', icon: '🟧',
          x: 15, y: 35, w: 10, h: 10,
          interactions: [
            {use: 'JST', do: [
              { remove: 'JST' },
              { set: 'JSTaway' },
              { talk: 'player', lines: ['I should let Yi Lu know that I\'ve put these back.']}
            ] },
            { when: { flag: 'drawerOrange_Open' }, do: [{ say: 'Bunch of wires.' }] },
            { do: [
              { set: 'drawerOrange_Open' },
              { give: 'noteOrange' },
            ] },
          ],
        },
        {
          id: 'blue drawer', icon: '🟦',
          x: 0, y: 70, w: 10, h: 10,
          interactions: [
            { do: [
              { say: 'Empty. Alex needs to restock the arduinos.' },
            ] },
          ],
        },
        {
          id: 'lock', icon: '#️⃣',
          x: 45, y: 23, w: 10, h: 10,
          interactions: [
            { when: { flag: 'unlocked' }, do: [{ say: 'Nothing but RPIs here.' }] },
            { do: [{ code: {
              prompt: "Tina has swapped the key lock to a 4-digit number lock. It has a note that says 'Happy Birthday!'",
              answer: '1130',
              success: [
                { set: 'unlocked' },
                {give: 'cake'},
                { lines: [
                  'Is this raspberry pie or raspberry pi?',
                ] },
              ],
              fail: [{ say: 'Incorrect. The code might be today\'s date.'}],
            } }] },
          ],
        },

        {
          id: 'lock3', icon: '🔒',
          x: 75, y: 23, w: 10, h: 10,
          interactions: [
            { use: 'knife', when: { notFlag: 'unlocked3' }, do: [
              { set: 'unlocked3' },
              { remove: 'knife'},
              { lines: [
                'You slash the knife into the lock. It snaps open.',
                'You see a display bought by Zeno for Senior Design.',
              ] },
              { give: 'kindle' },
            ] },
            { when: { flag: 'unlocked3' }, do: [{ say: 'Couple of ribbon cables.' }] },
            { do: [{ say: 'The regular cabinet 3 lock. Unfortunately the keys are not rendered in your dreams.' }] },
          ],
        },

        {
          id: 'pennCard', icon: '🟥',
          x: 85, y: 75, w: 8, h: 10,
          showIf: { notFlag: 'gotPennID', flag: 'giftClaimed'},   // gone once picked up
          interactions: [{ do: [{ set: 'gotPennID' }, { give: 'PennID' }] } ]
        },

        {
          id: 'AC', character: 'AC',
          x: 50, y: 45, w: 30, h: 40,
          showIf: { notFlag: 'acDead' },
          interactions: [
            {use: 'knife', do: [
              { talk: 'AC', lines: ['Easy there. We can talk it out!'] },
              { remove: 'knife' },
              { scare: { text: 'And there she goes...', image: 'assets/charAC_dead.png', sound: 'assets/sounds/short.mp3' } },
              { set: 'acDead' },
              { lines: ['You found a hand donor.'] },
              { give: 'hand2' },
              { talk: 'player', lines: ['That\'s... a handful.'] },
            ] },
            {use: 'PennID', do: [
              { talk: 'AC', lines: [
                {who: 'player', text: 'Is this PennCard yours?' },
                'Naw man! How can you even tell that\'s a PennCard? It just looks like a dirty red rectangle.',
              ] },
            ] },
            {use: 'cleanID', do: [
              { talk: 'AC', lines: [
                'Hey that\'s Josh\'s ID! He has been missing for quite some time now that I think about it.',
              ] },
              { set: 'infoGathered'}
            ] },
            {use: 'fullNote', do: [
              { talk: 'AC', lines: [
                {who: 'player', text: 'Do you have a phone? I need to call this number.' },
                'Wait, you don\'t have a phone?',
                'Whatever, I got chu.'
              ] },
              {give: 'phone'}
            ] },
            { use: 'bible',
              do: [
                {talk: 'AC', lines: [
                    {who: 'player', text: 'Hope the Bible makes you feel better.' },
                    "Amen! This reminds me of Daniel 2:22: \"He reveals deep and mysterious things and knows what lies hidden in darkness.\"",
                    "For your troubles.",
                ] },
                { remove: 'bible' },
                { give: 'chicken' },
                { pose: {AC: 'default'}}
            ] },
            { use: 'hand',       do: [{talk: 'AC', lines: ['Eww, what the helly? I\'m not touching that.',] },
                                      { pose: {AC: 'disgust'}}
            ] },
            { use: 'arm',        do: [{talk: 'AC', lines: ["Did Aurchie 3D print that?"] }] },
            { use: 'arm2',       do: [{talk: 'AC', lines: ["How realistic! Too bad Halloween has pasted."] }] },
            { use: 'arm3',       do: [{talk: 'AC', lines: ["Robot arm! Wow!"] }] },
            { use: 'chicken',    do: [{talk: 'AC', lines: ["A symbol of my gratitude."] }] },
            { use: 'cake',       do: [{talk: 'AC', lines: ["Ah! Happy birthday! Enjoy your virtual cake."] }] },
            { use: 'noteOrange', do: [{talk: 'AC', lines: ["I bet you can merge this note with another."] }] },
            { use: 'JST',        do: [{talk: 'AC', lines: ["I don't think wires will help me learn what a cock converter is.",
                                                           {who: 'player', text: "It's pronounced cuk..." }] }
            ] },
            { when: { flag: 'drawerYellow_Open' }, do: [
                { talk: 'AC', lines: [
                    'Must be the big HDMI cables that keep blocking the drawers.',
                    'Well I ain\'t gonna be the one to clean it up. Call the newly hired freshman.']},
                { pose: {AC: 'disgust'}},
                { give: 'contacts'}]},
            { do: [
                { talk: 'AC', lines: [
                    'Did you do the assignment?',
                    { who: 'player', text: 'What assignment? I was studying for the exam.' },
                    'What exam?',]
                },
                {pose: {AC: 'confused'}},
                {talk: 'AC', lines: ['God help me...']},
            ] },
          ],
        }
      ],
    },

    // ------------------------------------------------------------
    hallway: {
      name: 'Inventory Hallway',
      image: 'assets/hallway.PNG',
      exits: [
        { dir: 'left', to: 'office'},
      ],
      onEnter: [
        { when: { notFlag: 'hallIntro' }, do: [
          { set: 'hallIntro' },
          { lines: ['Storage cabinets and soldering stations line the walls.',
                    'You see someone that looks like E-load.'
          ] },
        ] },
      ],
      hotspots: [
        {
          id: 'wipe', icon: '🧻',
          x: 50, y: 60, w: 10, h: 10,
          showIf: { notFlag: 'gotWipe' },     // gone from the room once picked up
          interactions: [
            {when: { notFlag: 'wipeAllowed' }, do: [
              { talk: 'YZ', lines: ["I'm using dis.", "At least show me something you need to clean, anyways."] },
            ] },
            {when : { flag: 'wipeAllowed' }, do: [
              { set: 'gotWipe' },
              { give: 'wipe' },
            ] }
          ]
        },
        {
          id: 'delivery', icon: '👜',
          x: 50, y: 50, w: 10, h: 10,
          showIf: { flag: 'alexCalled' },     // appears after calling Alex
          interactions: [{ do: [{ give: 'battery'}] }],
        },
        {
          id: 'box', icon: '📦',
          x: 13, y: 24, w: 10, h: 10,
          showIf: { notFlag: 'gotHand' },     // swapped for 'bloodyBox' below after the hand
          interactions: [
            { do: [
              { set: 'gotHand' },
              { scare: { text: 'Blood seeps from the box...', image: 'assets/hand.jpg', sound: 'assets/sounds/short.mp3' } },
              { give: 'hand' },
            ] },
          ],
        },
        {
          id: 'bloodyBox', icon: '🅱️',
          x: 13, y: 24, w: 10, h: 10,         // same spot as 'box'
          showIf: { flag: 'gotHand' },
          interactions: [{ do: [{ say: 'A box of resistors, albeit a little bloody. Who hid the hand there?' }] }],
        },
        {
          id: 'exit', icon: '➡️',
          x: 21, y: 5, w: 10, h: 10,
          interactions: [
            { use: 'hand',  when: { has: 'hand2' }, do: COLD_SWEAT },
            { use: 'hand2', when: { has: 'hand' },  do: COLD_SWEAT },
            { use: 'hand2', do: [{ say: 'The door budges slightly under the help of one hand.' },] },
            { use: 'hand', do: [
              { say: 'The door budges slightly under the help of one hand. ' },
              { lines: [{ who: 'player', text: 'One more hand will do it. I don\'t feel quite comfortable, but it is what it is.' }] },
            ] },
            { do: [{ say: 'The exit door won\'t budge. You might need an extra hand.' }] },
          ],
        },
        {
          id: 'YZ', character: 'YZ',
          x: 10, y: 40, w: 30, h: 40,
          showIf: { notFlag: 'yzDead' },
          interactions: [
            { use: 'cake',    do: [{ talk: 'YZ', lines: ['Oh my god. Happy birthday, Dan!',] }] },
            { use: 'arm3',    do: MONSTER },
            { use: 'knife',   do: NEVER_WAKES_UP },
            { use: 'arm',     do: NEVER_WAKES_UP },
            { use: 'arm2',    do: NEVER_WAKES_UP },
            { use: 'chicken', do: EXAM_TIME },

            { when: { flag: 'evilYZ' }, do: [
              { pose: { YZ: 'evil'} },
              { talk: 'YZ', lines: ['There is no escape.'] },
            ] },

            { use: 'hand', when: {flag: 'evilYZ'}, do: [{talk: 'YZ', lines: ['It was for a ritual, hehe.']}]},

            { use: 'fullNote', when: { notFlag: 'evilYZ' }, do: [{ talk: 'YZ', lines: [
              'That\'s some sort of numbers, ya? Too bad I left my phone in the office with Amaris.',
            ] }] },

            { use: 'battery', when: { notFlag: 'evilYZ' }, do: [{ talk: 'YZ', lines: [
              'Ayo? Girish was actually looking for batteries for 2150.',
            ] }] },

            { use: 'PennID', 
              do: [{ talk: 'YZ', lines: [
                    { who: 'player', text: 'Is this yours?' },
                    'Why of course. No doubt about it. Uh-huh.',
                    { who: 'player', text: 'I still need to clean it to make sure.' },
                    'Ermmm.'] },
                    {set: 'wipeAllowed'}
                ] },

            { use: 'cleanID', when: { notFlag: 'infoGathered' }, do: [{ talk: 'YZ', lines: [
              { who: 'player', text: 'This is not yours.' },
              'I thought it was. I guess it\'s not.',
            ] } ]},

            { use: 'cleanID', when: { flag: 'infoGathered' }, 
            do: [{ talk: 'YZ', lines: [
                    'Poor Josh.',
                    { who: 'player', text: 'Did you cut off Josh\'s hand?' }] 
                },
                { pose: { YZ: 'evil'} },
                { talk: 'YZ', lines: ['See for yourself.'] },
                { give: 'knife' },
                { set: 'evilYZ' },
                { checkpoint: true },          // endings can rewind to here
            ]},

            { use: 'JST', do: [
              { pose: { YZ: 'sad' } },
              { talk: 'YZ', lines: ['Why are you giving it back to me?',] },
            ] },

            { when: { flag: 'talkedToYZ' }, do: [
              { pose: { YZ: 'yipee' } },
              { talk: 'YZ', lines: ['Back to work.',] },
            ] },

            { when: { flag: 'JSTaway' }, do: [
              { set: 'talkedToYZ' },
              { pose: { YZ: 'default' } },
              { talk: 'YZ', lines: [
                'Thanks for putting the wires away!',
                "Oh, is Mary still in the office? She left her bobby pin by the station earlier."
              ] },
              { give: 'bobbyPin'},
            ] },

            { do: [
                { talk: 'YZ', lines: [
                    {who: 'player', text: 'Yi Lu, do you know how to get out of here?' },
                    'Huh? It\'s still work time, buddy. Help me put these JST back in storage.' ] },
                {give: 'JST'},
            ] },
          ],
        },
      ],
    },
  },
};