// Words that get spelled in more than one way. Each line starts with how the menu spells it, then
// how customers might, so that a search finds the dish either way.
const SPELLINGS = [
    'achari achaari achar',
    'aloo alu aaloo allo',
    'baingon baingan baigan bengan begun',
    'bhaji bhajee bhajji bhajia baji',
    'bhuna bhunna bhoona buna',
    'bindi bhindi',
    'biryani biriyani briyani biriani birani byriani',
    'chaat chat chatt',
    'chana channa',
    'chapati chapatti chappati chapathi',
    'chilli chili chilly',
    'courgette cougette corgette',
    'daal dal dhal dall dhall dahl',
    'dansak dhansak dhansaak',
    'doner donner donor',
    'dupiaza dopiaza dupiyaza dopiyaza dopiazza',
    'gobi gobhi ghobi',
    'hariyali hariali haryali',
    'hydrabadi hyderabadi hydrabad hyderabad',
    'jalfrezi jalfraizi jalfreizi jalfrazi jalfreezi jalfrezzi jalfarezi',
    'jeera zeera jira',
    'kashmir kashmiri',
    'kebab kabab kebob kabob',
    'keema kheema kima',
    'khodu kodu kaddu',
    'korai karahi karai korahi kadai kadhai',
    'korma kurma khorma',
    'kulcha kulsha',
    'makkani makhani makhni makani',
    'masala massala masalla massalla masalah',
    'mattar matar mutter muttar',
    'methi mehti',
    'murghi murgh murgi murg',
    'naan nan',
    'omelette omelet omlette omlet',
    'pakora pakoda pakura',
    'paneer panir',
    'paratha parotha parata porota pratha',
    'passanda pasanda',
    'pathia patia pathya',
    'peshwari peshawari',
    'phall phal phaal',
    'pilau pilaf pilao pulao pullao',
    'popadom poppadom popadum poppadum papadum papadom pappadom pappadum papad',
    'puri puree poori pooree',
    'raitha raita rayta',
    'rajhastani rajasthani rajastani',
    'rogan rogon roghan rogun',
    'roti rotti',
    'saag sag',
    'samba sambar sambhar',
    'samosa somosa samoosa',
    'shami shamee shammi',
    'shaslik shashlik shashlick shaslick',
    'shatkora satkora shatkara',
    'sheek seekh sheekh seek shish sheesh',
    'tandoori tandori tanduri',
    'tarka tadka tarkha',
    'tikka tika ticka',
    'vindaloo vindalu vindallo'
].map(line => line.toUpperCase().split(' '))

const spellingsOf = new Map(SPELLINGS.flatMap(spellings => spellings.map(word => [word, spellings])))

/** "CHICKEN MASSALA" -> "CHICKEN MASALA": a name the way the menu spells it. */
export const usualSpelling = name =>
    name.toUpperCase().split(' ').map(word => spellingsOf.get(word)?.[0] ?? word).join(' ')

/** "SAAG ALOO" -> "SAAG SAG ALOO ALU AALOO ALLO": a name with all the ways to spell it, to search in. */
export const everySpelling = name =>
    name.toUpperCase().split(' ').flatMap(word => spellingsOf.get(word) ?? word).join(' ')

/** How many letters are wrong, missing or extra, if `typed` was meant to be the start of `word`. */
function mistakes(typed, word) {
    let row = Array.from({ length: word.length + 1 }, (_, i) => i)
    for (let i = 1; i <= typed.length; i++) {
        const next = [i]
        for (let j = 1; j <= word.length; j++) {
            next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (typed[i - 1] === word[j - 1]? 0 : 1))
        }
        row = next
    }
    return Math.min(...row)
}

/** Whether a name has a word that's nearly the one typed: "CHIKEN", "SAMOSAS", "VINDALLOO". */
export function nearlyIncludes(name, typed) {
    const allowed = typed.length < 5? 0 : typed.length < 8? 1 : 2
    return name.split(' ').some(word => mistakes(typed, word) <= allowed)
}
