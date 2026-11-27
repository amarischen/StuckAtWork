/*
 * ============================================================
 *  STORY FILE — this is the only file you need to edit.
 * ============================================================
 *
 * Everything below is a PLACEHOLDER demo so the game runs end to end.
 * Replace the text, characters, puzzles and culprit with your own story.
 *
 * Quick reference
 * ---------------
 * Hotspot positions (x, y, w, h) are PERCENT of the room view (0–100).
 *   Open index.html?debug and drag across the scene to measure one.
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
 *   { go: 'roomId' }                         change room
 *   { scare: 'TEXT' }  or { scare: { text, image, sound } }   jump scare
 *   { code: { prompt, answer, success: [...], fail: [...] } } password / keypad
 *   { wait: 1000 }                           pause (ms)
 *   { accuse: true }                         open the "who did it?" screen
 *   { end: { title, text } }                 ending screen
 *
 * Interactions: a hotspot's list of { use?, when?, do }.
 *   The FIRST one whose conditions match runs, so put special cases first.
 *   `use: 'item'` means the player selected that inventory item and clicked here.
 *
 * Write {player} anywhere in text to insert the player's name.
 */

window.STORY = {
  title: 'DETKIN AFTER DARK',
  startRoom: 'office',
  inventorySlots: 8,
  showLabels: false,

  // Characters
  player: {
    name: 'You',
    image: 'assets/mainSleep.png',
  },

  characters: {
    AC: {
      name: 'Dream Amaris',
      poses: {
        default: 'assets/charAC_default.JPG',
        confused: 'assets/charAC_confused.JPG',
      },
      pose: 'default',
    },
    YZ: {
      name: 'Dream E-Load',
      poses: {
        default: 'assets/charYZ_default.png',
        sad: 'assets/charYZ_sad.png',
      },
      pose: 'default',
    }
  },

  items: {
    smallKey:   { name: 'Small key',        icon: '🗝️', desc: 'Tiny. Fits a drawer, maybe.' },
    noteYellow: { name: 'Second note',      icon: '🏷', desc: 'Scrawled: "#-TEA". The first half is smudged.' },
    noteOrange: { name: 'First note',       icon: '🏷', desc: 'Scrawled: "HEY-#". The latter half is smudged."' },
    fullNote:   { name: 'Full note',        icon: '📜', desc: 'Scrawled: "HEY-10-TEA".' },
    badge:      { name: 'Penn Card',        icon: '🪪', desc: 'A Detkin staff badge. It has a photo of someone you don\'t recognize.' },
    bible:      { name: 'Bible',            icon: '📖', desc: 'The new testament. Who\'s religious like that?' },
    cake:       { name: 'Raspberry cake',   icon: '🍰', desc: 'A slice of cake. Tastes like twenty-one.' }
  },

  // Combining two inventory items
  combos: [
    { a: 'noteYellow', b: 'noteOrange', do: [{ remove: ['noteYellow', 'noteOrange'] }, { give: 'fullNote' }] },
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
          x: 10, y: 60, w: 20, h: 20,
          interactions: [
            { when: { flag: 'drawerYellow_Open' }, do: [{ say: 'Empty now.' }] },
            { use: 'smallKey', do: [
              { remove: 'smallKey' },
              { set: 'drawerYellow_Open' },
              { say: 'Click. The drawer slides open…' },
              { give: 'noteYellow' },
            ] },
            { do: [{ say: 'It\'s jammed. You need a tool of some sort to crack it.' }] },
          ],
        },
        {
          id: 'orange drawer', icon: '🟧',
          x: 10, y: 35, w: 20, h: 20,
          interactions: [
            { when: { flag: 'drawerOrange_Open' }, do: [{ say: 'Bunch of wires.' }] },
            { do: [
              { set: 'drawerOrange_Open' },
              { give: 'noteOrange' },
            ] },
          ],
        },
        {
          id: 'blue drawer', icon: '🟦',
          x: 0, y: 65, w: 20, h: 20,
          interactions: [
            { do: [
              { say: 'Empty. Alex M needs to restock the arduinos.' },
            ] },
          ],
        },
        {
          id: 'lock', icon: '🔒',
          x: 42, y: 16, w: 16, h: 24,
          interactions: [
            { when: { flag: 'unlocked' }, do: [{ say: 'Nothing but RPIs here.' }] },
            { do: [{ code: {
              prompt: 'Tina swaped the key lock to a 4-digit number lock. It has a note that says Happy Birthday!',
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
          id: 'AC', character: 'AC', image: 'assets/charAC_default.JPG',
          x: 50, y: 45, w: 30, h: 40,
          interactions: [
            { use: 'bible',
              do: [
                {talk: 'AC', lines: [
                    {who: 'player', text: 'Hope the Bible makes you feel better.' },
                    "Thank you! This reminds me of Daniel 2:22: \"He reveals deep and mysterious things and knows what lies hidden in darkness\"",
                    "For your troubles",
            ] }] },
            { use: 'cake',
              do: [
                {talk: 'AC', lines: [
                    "Ah! Happy birthday! Enjoy your virtual cake.",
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
          { lines: ['Storage cabinets and soldering stations line the walls.'] },
        ] },
      ],
      hotspots: [
        {
          id: 'bins', label: 'Parts bins', icon: '📦',
          x: 8, y: 40, w: 20, h: 30,
          interactions: [
            { when: { notFlag: 'gotKey' }, do: [
              { set: 'gotKey' },
              { say: 'Under a pile of resistors…' },
              { give: 'smallKey' },
            ] },
            { do: [{ say: 'Just resistors. Thousands of resistors.' }] },
          ],
        },
        {
          id: 'cabinet', label: 'Storage cabinet', icon: '🚪',
          x: 40, y: 25, w: 14, h: 45,
          interactions: [
            { when: { notFlag: 'cabinetScare' }, do: [
              { set: 'cabinetScare' },
              { scare: 'BANG' },
              { lines: ['Something falls out of the cabinet. Just a box of breadboards… right?'] },
              { give: 'badge' },
            ] },
            { do: [{ say: 'The cabinet creaks. Nothing else inside.' }] },
          ],
        },
        {
          id: 'staff', label: 'Suspect 2', icon: '🧑‍🔧',
          x: 62, y: 30, w: 11, h: 40,
          interactions: [
            { use: 'badge', do: [{ talk: 'staff', lines: [
              { who: 'player', text: 'Is this yours?' },
              'TODO: Suspect 2 reacts to the badge.',
            ] }] },
            { do: [{ talk: 'staff', lines: ['TODO: Suspect 2 dialogue.'] }] },
          ],
        },
        {
          id: 'student', label: 'Suspect 3', icon: '🧑‍💻',
          x: 78, y: 32, w: 11, h: 38,
          interactions: [
            { do: [{ talk: 'student', lines: ['TODO: Suspect 3 dialogue.'] }] },
          ],
        },
      ],
    },
  },
};