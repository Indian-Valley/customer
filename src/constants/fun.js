// The words for the app's little jokes. What sets each one off is in utils/surprises.js.

/** Tapping the big words at the top of Home swaps them for one of these: [small line, big line]. */
export const PUNS = [
    ['Raita here,', 'RAITA NOW!'],
    ['Another naan', 'BITES THE DUST!'],
    ['Tikka chance', 'ON ME!'],
    ['Livin\' on a', 'PANEER!'],
    ['You\'re the naan', 'THAT I WANT!'],
    ['Korma, korma', 'CHAMELEON!'],
    ['Balti and', 'THE BEAST!'],
    ['It\'s naan of your', 'BUSINESS!'],
    ['A little', 'PILAU TALK!']
]

/** Greetings for one day only, as day/month. Diwali moves, so it's listed by year. */
export const SPECIAL_DAYS = {
    '1/1': 'Happy New Year',
    '14/2': 'Happy Valentine\'s Day',
    '31/10': 'Happy Halloween',
    '5/11': 'Happy Bonfire Night',
    '24/12': 'Merry Christmas',
    '25/12': 'Merry Christmas',
    '26/12': 'Happy Boxing Day',
    '31/12': 'Happy New Year\'s Eve',

    '29/10/2027': 'Happy Diwali',
    '17/10/2028': 'Happy Diwali',
    '5/11/2029': 'Happy Diwali',
    '26/10/2030': 'Happy Diwali'
}

/** For searches that find nothing because it's another kind of restaurant's food. `instead` is what we do have. */
export const SEARCH_JOKES = [
    {
        words: ['PIZZA', 'PEPPERONI', 'MARGHERITA', 'CALZONE'],
        title: 'Wrong kind of dough',
        text: 'No pizza here. But our cheese naan is round, and it has cheese in it.',
        instead: 'Cheese naan'
    },
    {
        words: ['BURGER', 'CHEESEBURGER', 'HAMBURGER', 'HOTDOG', 'HOT DOG'],
        title: 'You can\'t eat that with a naan',
        text: 'We don\'t do burgers. Our doner kebabs do come with a kick, though.',
        instead: 'Doner kebab'
    },
    {
        words: ['SUSHI', 'SASHIMI', 'RAMEN', 'KATSU'],
        title: 'So close. Just 5,900 miles out',
        text: 'No sushi, but we do have plenty of rice.',
        instead: 'Rice'
    },
    {
        words: ['NOODLE', 'NOODLES', 'CHOW MEIN', 'STIR FRY', 'SPRING ROLL', 'PASTA', 'SPAGHETTI', 'LASAGNE'],
        title: 'We\'re not wired for noodles',
        text: 'How about a biryani? It\'s just as good for piling on a plate.',
        instead: 'Biryani'
    }
]

/** Shown in turn while an order is being sent. */
export const WHILE_SENDING = [
    'This only takes a moment.',
    'Waking up the tandoor…',
    'Counting out the popadoms…',
    'Telling the chef you said hello…',
    'Finding the big spoon…'
]

/** For anyone who finds the chef's secret, one at a time. */
export const SECRETS = [
    'The secret ingredient is love. The rest is on the menu.',
    'Nobody has ever really shared a peshwari naan. They just said they would.',
    'One popadom is a snack. Two is a starter. Nobody has ever stopped at two.',
    'If you can still feel your tongue, it wasn\'t a phall.',
    'Yes, you can have curry two days in a row. We won\'t tell anyone.'
]
