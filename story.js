/*
 * ============================================================
 *  STORY FILE
 * ============================================================
 * Hotspot positions (x, y, w, h) are PERCENT of the room view (0–100).
 *
 * Conditions (used in `when`, `showIf`):
 *   { has: 'item' }   { notHas: 'item' }   { flag: 'x' }   { notFlag: 'x' }
 *   Each can be a string or an array; all parts must be true.
 *
 * Actions (used in `do`, intro, onEnter, endings) — a list, run top to bottom:
 *   { say: 'text' }                          short line in the message bar
 *   { talk: 'charId', lines: [...] }         dialogue; a line is a string (spoken by talk)
 *                                            or { who: 'player' | 'charId', text: '...' }
 *   { lines: [...] }                         no talk = narrator (italic, no portrait)
 *   { give: 'item' }   { remove: 'item' }    inventory
 *   { set: 'flag' }    { unset: 'flag' }     remember things
 *   { scare: 'TEXT' }  or { scare: { text, image, sound } }   jump scare
 *   { code: { prompt, answer, success: [...], fail: [...] } } password / keypad
 *   { end: { id, title, text } }             ending screen; id = one of `endings` below
 *   { checkpoint: true }                     save this moment; endings offer "go back" to it
 *   { say: 'text', link: 'https://…' }       clickable link in the message bar (or link: { text, url })
 *   { popup: { title, text, link, button } } a window over the room with a Close button
 *
 * Items can have `interactions` too (list of { when?, do }): clicking the item runs
 * the first match instead of selecting it. Used for the phone.
 *
 * Interactions: a hotspot's list of { use?, when?, do }.
 *   The FIRST one whose conditions match runs, so put special cases first.
 *   `use: 'item'` means the player selected that inventory item and clicked here.
 */

const GIFT_CARD_URL = 'https://youtu.be/dQw4w9WgXcQ';

// Ending 2 can be reached two ways (hand on door, or Amaris's hand on door), so it lives here once
const COLD_SWEAT = [
  { lines: ['With a hand on each side, you heave. The door groans… and gives way.'] },
  { end: {
    id: 'coldSweat',
    title: 'COLD SWEAT',
    text: 'You jolt awake, drenched in cold sweat.\n\nIt was just a dream… right?\n\nWhy are your hands so sticky?',
  } },
];

window.STORY = {
  title: 'ESCAPE DETKIN',
  startRoom: 'office',
  inventorySlots: 8,
  showLabels: false,

  // The 3 endings (order = order on the tracker)
  endings: [
    { id: 'neverWake', title: 'Never Wakes Up' },
    { id: 'coldSweat', title: 'Cold Sweat' },
    { id: 'examTime',  title: 'Exam Time' },
  ],
  checkpointButton: '↺ Go back to the knife',
  checkpointText: 'You find yourself back in the hallway, knife in hand…',

  // Characters
  player: {
    name: 'You',
    image: 'assets/mainSleep.png',
  },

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
      },
      pose: 'default',
    }
  },

  items: {
    smallKey:   { name: 'Small key',        icon: '🗝️', desc: 'Tiny. Fits a drawer, maybe.' },
    noteYellow: { name: 'Second note',      icon: '🏷', desc: 'Scrawled: "#-TEA". The first half is smudged.' },
    noteOrange: { name: 'First note',       icon: '🏷', desc: 'Scrawled: "HEY-#". The latter half is smudged.' },
    fullNote:   { name: 'Full note',        icon: '📜', desc: 'Scrawled: "HEY10TEA".' },
    PennID:     { name: 'Penn Card',        icon: '⬛', desc: 'It looks old and worn. You can\'t distinguish the person on it.' },
    cleanID:    { name: 'Clean Penn Card',  icon: '🪪', desc: 'The ID photo shows a young man.' },
    bible:      { name: 'Bible',            icon: '📖', desc: 'The new testament. Who\'s religious like that?' },
    cake:       { name: 'Raspberry cake',   icon: '🍰', desc: 'A slice of cake. Tastes like twenty-one.' },
    JST:        { name: '2mm JST wires',    icon: '🪢', desc: 'A handful.' },
    bobbyPin:   { name: 'Hair pin',         icon: '📎', desc: 'A small metal hair clip.' },
    hand:       { name: 'Severed hand',     icon: '🖐️', desc: 'It\'s calloused from holding a camera, perhaps.' },
    wipe:       { name: 'Wipe',             icon: '🧻', desc: 'Classic paper towels.' },
    knife:      { name: 'Knife',            icon: '🗡️', desc: 'Perfectly sharp yet reeks of rust.' },
    hand2:      { name: 'Amaris\'s hand',   icon: '🤚', desc: 'Still warm. You try not to think about it.' },
    chicken:    { name: 'Chicken',          icon: '🍗', desc: 'Divinely crispy. Either from Vivi\'s or McDonald\'s.' },
    phone: {
      name: 'Phone', icon: '📱', desc: 'You can call someone with this.',
      interactions: [
        // After the right number: clicking the phone shows the gift card link
        { when: { flag: 'giftClaimed' }, do: [
          { say: '🎁 Your gift card:', link: { text: 'Claim it here', url: GIFT_CARD_URL } },
        ] },
        // Before: clicking the phone opens the keypad
        { do: [{ code: {
          prompt: 'Who do you want to call?',
          answer: ['hey10tea', 'HEY10TEA'],   // not case-sensitive
          success: [
            { set: 'giftClaimed' },
            { popup: {
              title: 'HAPPY BIRTHDAY!',
              text: 'I got you a HeyTea gift card. I promise it is not a scam.',
              link: { text: '🎁 Claim your gift card 🎁', url: GIFT_CARD_URL },
            } },
          ],
          fail: [{ say: 'The number you have dialed is not in service.' }],
        } }] },
      ],
    },
  },

  // Combining two inventory items
  combos: [
    { a: 'noteYellow', b: 'noteOrange', do: [{ remove: ['noteYellow', 'noteOrange'] }, { give: 'fullNote' }] },
    { a: 'PennID',     b: 'wipe',       do: [{ remove: ['PennID', 'wipe'] }, { give: 'cleanID' }] }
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
              { scare: { text: 'BANG!'} },
              { set: 'drawerYellow_Open' },
              { say: 'Everything popped out. Amongst the scattered SD cards is a partial note.' },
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
              { say: 'Empty. Alex M needs to restock the arduinos.' },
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
                'Seems like Zeno left the Bible here as a joke.',
              ] },
              { give: 'bible' },
            ] },
            { when: { flag: 'unlocked3' }, do: [{ say: 'Couple of ribbon cables.' }] },
            { do: [{ say: 'The regular cabinet 3 lock. Unfortunately the keys are not rendered in your dreams.'}],
            } ] },

        {
          id: 'pennCard', icon: '⬛',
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
              { scare: { text: '...', image: 'assets/charAC_dead.png'} },
              { set: 'acDead' },
              { lines: ['You found a hand donor.'] },
              { give: 'hand2' },
              { talk: 'player', lines: ['That\'s... two hands now.'] },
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
                'I got chu, boy.',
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
            { use: 'cake',
              do: [
                {talk: 'AC', lines: ["Ah! Happy birthday! Enjoy your virtual cake.",] }] },
            { use: 'JST',
              do: [
                {talk: 'AC', lines: [
                    "I don't think wires will help me learn what a cock converter is.",
                    {who: 'player', text: "It's pronounced cuk..." },
            ] }] },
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
            { do: [
              { set: 'gotWipe' },
              { give: 'wipe' },
            ] },
          ],
        },
        {
          id: 'box', icon: '📦',
          x: 13, y: 24, w: 10, h: 10,
          showIf: { notFlag: 'gotHand' },     // swapped for 'bloodyBox' below after the hand
          interactions: [
            { do: [
              { set: 'gotHand' },
              { scare: { text: 'Blood seeps from the box...', image: 'assets/hand.jpg'} },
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
            { when: { flag: 'yzNormal' }, do: [
              { talk: 'YZ', lines: ['Here, I got the door.'] },
              { lines: ['You slip through the door into the light...'] },
              { end: {
                id: 'examTime',
                title: 'EXAM TIME',
                text: 'You wake up at your desk. Your alarm is ringing. You did not study for 580.\n\nHappy birthday!',
              } },
            ] },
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
          id: 'YZ', character: 'YZ', image: 'assets/charYZ_default.png',
          x: 10, y: 40, w: 30, h: 40,
          interactions: [
            { use: 'cake', do: [{ talk: 'YZ', lines: [
              'Oh my god. Happy birthday, Dan!',
            ] }] },

            // Ending 1: knife on Yi Lu
            { use: 'knife', when: { flag: 'yzNormal' }, do: [
              { talk: 'YZ', lines: ['Not cool! Put that away, I\'m holding the door for you!'] },
            ] },
            { use: 'knife', do: [
              { pose: { YZ: 'evil' } },
              { talk: 'YZ', lines: ['You really thought that would work on me?'] },
              { scare: { text: 'Adios!' } },
              { lines: ['Her laughter is the last thing you hear.'] },
              { end: {
                id: 'neverWake',
                title: 'NEVER WAKES UP',
                text: 'The hallway lights flicker out one by one.\n\nYou never wake up.',
              } },
            ] },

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

            { use: 'PennID', do: [{ talk: 'YZ', lines: [
              { who: 'player', text: 'Is this yours?' },
              'Why of course. No doubt about it. Uh-huh.',
            ] }] },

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
                'Thanks for the help!',
                "Oh, is Mary in the office? She left her bobby pin by the station earlier."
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