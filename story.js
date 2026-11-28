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
 * Interactions: a hotspot's (or item's) list of { use?, when?, do }.
 *   The FIRST one whose conditions match runs, so put special cases first.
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
    text: 'You jolt awake, drenched in cold sweat.\n\nIt was just a dream... right?\n\nHappy birthday!',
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
    { talk: 'YZ', lines: ['Here, I got the door.'] },
    { lines: ['You slip through the door into the light...'] },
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
        title: 'WHERE ARE THE PEOPLE?',
        text: 'You killed them.\n\nYou woke up, overwhelmed by guilt.\n\nHappy birthday!',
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
    { id: 'monster',   title: 'Where are the people?' },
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
    alex:     { name: 'Alex (on the phone)',     icon: '📞' },
    freshman: { name: 'Freshman (on the phone)', icon: '📞' },
    sid:      { name: 'Sid (on the phone)',      icon: '📞' },
  },

  items: {
    noteYellow: { name: 'Second note',      icon: '🏷', desc: 'Scrawled: "##TEA". The first half is smudged.' },
    noteOrange: { name: 'First note',       icon: '🏷', desc: 'Scrawled: "HEY##". The latter half is smudged.' },
    fullNote:   { name: 'Full note',        icon: '📜', desc: 'Scrawled: "HEY10TEA".' },
    PennID:     { name: 'Penn Card',        icon: '🟥', desc: 'It looks old and worn. You can\'t distinguish the person on it.' },
    cleanID:    { name: 'Clean Penn Card',  icon: '🪪', desc: 'The ID photo shows a young man.' },
    bible:      { name: 'Digital kindle',   icon: '🌅', desc: 'The new testament is loaded. Who\'s religious like that?' },
    cake:       { name: 'Raspberry cake',   icon: '🍰', desc: 'A slice of cake. Tastes like twenty-one.' },
    JST:        { name: '2mm JST wires',    icon: '🪢', desc: 'Tangled.' },
    bobbyPin:   { name: 'Hair pin',         icon: '📎', desc: 'Small and metallic.' },
    hand:       { name: 'Severed hand',     icon: '🖐️', desc: 'Found in a box. It\'s calloused from holding a camera, perhaps.' },
    wipe:       { name: 'Wipe',             icon: '🧻', desc: 'Classic paper towels.' },
    knife:      { name: 'Knife',            icon: '🗡️', desc: 'Perfectly sharp yet reeks of rust.' },
    hand2:      { name: 'Amaris\'s hand',   icon: '🤚', desc: 'Still warm. You try not to think about it.' },
    chicken:    { name: 'Chicken',          icon: '🍗', desc: 'Divinely fried. Either from Vivi\'s or McDonald\'s.' },
    battery:    { name: 'Battery',          icon: '🔋', desc: 'Charged.' },
    kindle:     { name: 'Kindle',           icon: '🔲', desc: 'A Kindle e-ink display. It\'s dead.' },
    arm:        { name: 'Holy Murderer',    icon: '🦾', desc: 'An enchanted or cursed arm, depending on who you ask. Kills evil.' },

    contacts:   { name: 'Contacts',         icon: '📓', desc: 'A list of phone numbers.',
                interactions: [
                { do: [{ popup: { title: 'Contacts', text: 'Alex: 206\nFreshie: 555\nSid: 215' } }] },
                ]},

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
            // Sid
            { answer: '215', do: [
              { talk: 'sid', lines: [
                'What\'s up?',
                { who: 'player', text: 'Hi Sid, this is Daniel. Can you take me out of Detkin?' },
                'Oh hey, Daniel. You\'re funny. Anyways, happy birthday!'] 
              },
              { lines: ['No one wants you to leave.']}] },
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
    { a: 'hand2',      b: 'bible',      do: [{ remove: ['hand2', 'bible'] }, { give: 'arm' }] },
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
              { lines: [
                'You slash the knife into the lock. It snaps open.',
                'You see a display bought by an ESE 1110 team.',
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
          interactions: [
            { do: [
              { set: 'gotPennID' },
              { give: 'PennID' },
            ] },
          ],
        },

        {
          id: 'AC', character: 'AC',
          x: 50, y: 45, w: 30, h: 40,
          showIf: { notFlag: 'acDead' },      // gone after ending-2 route
          interactions: [
            {use: 'knife', do: [
              { talk: 'AC', lines: ['Easy there. We can talk it out!'] },
              { scare: { text: 'And there she goes...', image: 'assets/charAC_dead.png', sound: 'assets/sounds/short.mp3' } },
              { set: 'acDead' },
              { lines: ['You found a hand donor.'] },
              { give: 'hand2' },
              { talk: 'player', lines: ['That\'s... a handful.'] },
            ] },
            {use: 'hand', do: [
              { talk: 'AC', lines: [
                'Eww, what the helly? I\'m not touching that.',
              ] },
              { pose: {AC: 'disgust'}}
            ] },
            {use: 'PennID', do: [
              { talk: 'AC', lines: [
                {who: 'player', text: 'Is this yours?' },
                'Oh wow that PennCard looks so dirty. How can you even tell who it belongs to?',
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
                {who: 'player', text: 'Do you have a phone?' },
                'Wait, you don\'t have a phone? I got chu.',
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
            { use: 'cake',       do: [{talk: 'AC', lines: ["Ah! Happy birthday! Enjoy your virtual cake."] }] },
            { use: 'noteOrange', do: [{talk: 'AC', lines: ["I bet you can merge this note with another."] }] },
            { use: 'JST',
              do: [
                {talk: 'AC', lines: [
                    "I don't think wires will help me learn what a cock converter is.",
                    {who: 'player', text: "It's pronounced cuk..." },
            ] }] },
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
              { talk: 'YZ', lines: ["I'm using dis.", "You've got nothing to clean, anyways."] },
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
          interactions: [
            { do: [
                { say: 'A bunch of batteries, not Arduinos.' },
                { give: 'battery'}] },
          ],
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
          interactions: [
            { do: [{ say: 'Just a box of resistors, albeit a little bloody.' }] },
          ],
        },
        {
          id: 'exit', icon: '➡️',
          x: 21, y: 5, w: 10, h: 10,
          interactions: [
            // Ending 3: Yi Lu is holding the door
            { when: { flag: 'yzNormal' }, do: EXAM_TIME },
            
            // Ending 2: both hands
            { use: 'hand',  when: { has: 'hand2' }, do: COLD_SWEAT },
            { use: 'hand2', when: { has: 'hand' },  do: COLD_SWEAT },
            { use: 'hand2', do: [
              { say: 'The door budges slightly under the help of one hand.' },
            ] },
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
            { use: 'cake', do: [{ talk: 'YZ', lines: [
              'Oh my god. Happy birthday, Dan!',
            ] }] },

            { use: 'knife', when: { flag: 'yzNormal' }, do: [
              { talk: 'YZ', lines: ['Not cool! Put that thing down.'] },
              { say: 'You can\'t kill her with her own weapon.'}
            ] },

            { use: 'arm', when: { flag: 'evilYZ' }, do: MONSTER },

            // Ending 1: knife on Yi Lu
            { use: 'knife', do: NEVER_WAKES_UP },

            // Ending 3: chicken turns her back to normal
            { use: 'chicken', do: [
              { remove: 'chicken' },
              { unset: 'evilYZ' },
              { set: 'yzNormal' },
              { pose: { YZ: 'yipee' } },
              { talk: 'YZ', lines: [
                { who: 'player', text: 'You\'re not you when you\'re hungry.' },
                'Aiya, holy chicken! Beautiful. I feel like a new person.',
                { who: 'player', text: 'Mad no longer?' },
                'Yeah. Say, let me do something for you.',
              ] },
            ] },
            { when: { flag: 'yzNormal' }, do: [
              { talk: 'YZ', lines: ['The exit, how about that?'] },
            ] },

            { when: { flag: 'evilYZ' }, do: [
              { pose: { YZ: 'evil'} },
              { talk: 'YZ', lines: [
                'There is no escape.',
              ] },
            ] },
            
            { use: 'fullNote', do: [{ talk: 'YZ', lines: [
              'That\'s some sort of numbers, ya? Too bad I left my phone in the office with Amaris.',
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
              { talk: 'YZ', lines: [
                'Why are you giving it back to me?',
              ] },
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