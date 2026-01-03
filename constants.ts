
import { DiceConfig } from './types';

export const DEFAULT_DICE_CONFIG: DiceConfig = {
   hairColors: [ "Medium Brown", "Light Brown", "Blonde", "Redhead", "Pastel lavender", "Auburn red", "Ash blonde", "Rose gold", "Jet black", "Chestnut brown", "Honey caramel", "Platinum blonde" ],
            hairStyles: [ "long and straight", "bangs", "ponytail", "bun", "messy bun", "pigtails", "Sleek straight hair with blunt micro bangs", "Half-up top knot with soft curls", "Mini pigtails with pastel scrunchies", "Low messy bun with curtain bangs", "Braided crown with tiny flowers tucked in", "Loose beach waves with a silk headband", "Half-up bow bun made from hair", "High bubble ponytail with colorful hair ties", "Messy space buns with loose face-framing strands" ],
            builds: [ "slender build", "petite build", "tall build", "short build", "tall & skinny build" ],
            outfits: [ "sundress", "short skirt and tube top", "bra & panties", "crocheted blouse", "flimsy clear plastic top and socks", "Low-waisted gingham bikini + Sunscreen + Joint", "PLASTIC STRING BIKINI", "MESH BODYSUIT", "SHORT CUT-OFF SHORTS AND TINY WHITE TANK TOP", "FUTURISTIC LINGERIE", "SHORT WHITE DRESS + NPR TOTE", "STRIPED BIKINI + PLASTIC KIMONO", "TRIANGLE BIKINI + BANDANA", "PASTEL CROCHET BIKINI + SHELL ANKLET + BIRKENSTOCKS", "PLASTIC ONE-PIECE + BIKINI BRIEFS + WAYFARER SUNGLASSES", "MINISKIRT + TORN SHIRT", "FISHNET ROMPER + GREEN SCRUNCHIE + FLIP-FLOPS", "Microskirt", "Pleated skirt", "Undies", "FISHNET BODYSUIT", "tassles", "feathers", "paint", "snakes", "plastic cling wrap", "open pajamas", "footie pajamas with back flap open", "bubbles", "pleated cut-off skirt", "cling wrap", "nothing but socks", "cut-out bikini", "invisible bikini", "nothing but bra", "nothing but panties", "loincloth", "tattered remnants", "holes", "magic underwear", "magic undies", "futuristic bra", "futuristic panties", "neon bra" ],
            accessories: [ "delicate pearl necklace", "bow-shaped hair clip", "choker with a heart pendant", "charm bracelet", "dainty ankle bracelet", "velvet ribbon headband", "fingerless lace gloves", "colorful earrings", "Joint", "Blunt", "Pastel scrunchie", "Ruffle-trim socks", "Charm anklet", "Floral silk scarf", "Tiny crossbody bag", "Pearl drop earrings", "Straw hat", "Beaded phone charm", "Heart-shaped sunglasses", "Mini bow hair clips", "best friend", "daughter", "daughters", "bikini girls", "bubbles" ],
            tattoos: [ "no tattoos", "small discreet tattoo", "Tiny cherry blossom on the wrist", "Minimal heart outline behind the ear", "Mini crescent moon tattoo", "Delicate butterfly tattoo", "Tiny wave tattoo", "Small paw print tattoo", "Single daisy tattoo", "Tiny ribbon bow tattoo", "Little star cluster tattoo", "LITTLE CAESAR'S BACK PIECE TATTOO", "heart tattoos around nipples", "arrow pointing down tattoo on lower back", "arrow pointing down tattoo on stomache", "'Open For Business' tattoo on lower stomache", "'Thug Life' tattoo in gothic script on chest", "prison tattoos", "heart tattoos around nips" ],
            heights: [ "tall", "average height", "petite", "short" ],
            activities: [
                "reading a book in a cafe", "jogging in a park", "painting a landscape", "coding at a desk",
                "playing guitar on a stage", "gardening in a backyard", "baking cookies in a kitchen",
                "practicing yoga outdoors", "sketching in a notebook", "volunteering at an animal shelter",
                "exploring an ancient ruin", "attending a music festival", "stargazing with a telescope",
                "rock climbing indoors", "meditating by a waterfall", "writing in a journal",
                "playing chess in a library", "visiting an art museum", "bird watching in the forest",
                "sculpting clay"
            ],
            imageDimensions: [ "portrait-style", "full-body shot", "close-up", "wide shot", "bust shot", "from behind", "full body" ],
            photoTypes: [ "realistic photo", "portrait", "blackandwhite", "photorealistic longexposure", "hyperrealistic street", "photorealistic night", "hyperrealistic landscape", "photorealistic wildlife", "hyperrealistic nature", "photorealistic candid", "security cam", "spy cam", "hidden cam", "hyperrealistic aerial", "photorealistic digital art" ]
};

export const MAX_PROMPT_HISTORY = 10;

// IMPORTANT: Replace with your own ImgBB API key for the upload feature to work.
// This is a free key from api.imgbb.com
export const IMGBB_API_KEY = "0901deb1cec389f43f145c1a17964b85";
