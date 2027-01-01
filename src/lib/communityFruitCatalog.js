import { siteUrl } from './siteUrls.js';

export const COMMUNITY_PATH = '/community/';
export const COMMUNITY_DESCRIPTION = 'Explore a curated collection of fan-made Devil Fruits, with creator credits, abilities, strengths, weaknesses, and site-estimated stats.';
export const COMMUNITY_EDITORIAL_NOTE = 'Original concepts belong to their credited creators.';
export const COMMUNITY_TYPES = ['Paramecia', 'Zoan', 'Ancient Zoan', 'Mythical Zoan', 'Logia'];
export const COMMUNITY_SUBMISSION_FIELDS = [
    ['Creator credit', 'The public name or username you want displayed.'],
    ['Fruit name and type', 'An original name and a type: Paramecia, Zoan, Ancient Zoan, Mythical Zoan, or Logia.'],
    ['Summary and overview', 'A short introduction and two paragraphs explaining how the power works.'],
    ['Abilities', 'At least three specific things the power can do.'],
    ['Strengths', 'At least three situations where the fruit is useful.'],
    ['Weaknesses', 'At least three meaningful weaknesses or counters beyond the usual water and Seastone weakness.'],
    ['Limits', 'Explain its range, duration, stamina cost, and how an opponent can counter it.'],
];
export const COMMUNITY_SUBMISSION_EMAIL = `mailto:info@onepiecedevilfruits.com?subject=${encodeURIComponent('Community Devil Fruit submission')}&body=${encodeURIComponent(COMMUNITY_SUBMISSION_FIELDS.map(([label, hint]) => `${label}\n${hint}\n\nYour answer:\n`).join('\n'))}`;

const communityFruits = [
    {
        slug: 'mold-mold-fruit',
        name: 'Mold-Mold Fruit',
        type: 'Paramecia',
        submittedBy: 'Hersmy',
        image: '/images/community/mold-mold-fruit.webp',
        imageCredit: 'Site concept art',
        about: 'Grow and control fungus, spreading spores to break down materials, conceal movement, or build temporary defenses.',
        overview: [
            'The Mold-Mold Fruit turns damp ground, timber, and abandoned structures into a growing network of fungus. The user seeds surfaces with spores, then directs the growth into mats, branching barriers, or drifting clouds.',
            'It rewards preparation rather than instant destruction. Wood and other organic material decay fastest; metal corrodes slowly enough that an opponent can usually react. The user is immune to natural toxins and spores, but allies still need protection.',
        ],
        abilities: [
            'Seed nearby surfaces with spores and accelerate fungal growth on them.',
            'Break down organic material and gradually corrode exposed metal; intact armor cannot be dissolved in a single touch.',
            'Shape dense fungal growth into cover, soft landing pads, and temporary walls.',
            'Release irritating spore clouds to obstruct sight and force opponents away from narrow passages.',
        ],
        strengths: [
            'Strong area control in damp, enclosed spaces where spores linger.',
            'Can undermine wooden defenses and equipment without a direct confrontation.',
            'Creates useful cover, cushioning, and obstacles from a modest amount of material.',
        ],
        weaknesses: [
            'Dry air and sustained heat slow growth and destroy exposed colonies.',
            'Strong ventilation scatters spore clouds before they build up.',
            'Growth is gradual on metal and cannot instantly rot a living opponent.',
            'Allies can be affected by the spores; natural toxin immunity does not protect the user from fire or weapons.',
        ],
        limits: {
            range: 'Precise control within roughly 20 metres. Released spores drift farther but cannot be steered there.',
            duration: 'Colonies need moisture and material to survive; shaped defenses soften after the user stops maintaining them.',
            cost: 'Rapid growth and dense clouds consume stamina. Large barriers need an existing colony and enough organic material.',
            counterplay: 'Keep moving, ventilate enclosed spaces, and use heat or dry ground to prevent the network from spreading.',
        },
        ratings: { attack: 68, defense: 70, utility: 88 },
        power: 75,
        ratingNotes: 'Its best tools are preparation and area control. Modest immediate damage and a reliance on moisture keep it below more direct combat powers.',
    },
    {
        slug: 'basilisk-basilisk-fruit',
        name: 'Basilisk-Basilisk Fruit',
        type: 'Mythical Zoan',
        submittedBy: 'Slaser',
        image: '/images/community/basilisk-basilisk-fruit.webp',
        imageCredit: 'Site concept art',
        about: 'Transform into a legendary basilisk, combining armored scales, paralytic venom, and a short-range gaze that gradually petrifies a target.',
        overview: [
            'This Mythical Zoan grants a full basilisk form and a hybrid form with scaled armor, claws, and venomous fangs. The full form favors strength and reach, while the hybrid form leaves the user better able to handle weapons and move through confined spaces.',
            'Its petrifying gaze is dangerous at close range, but it requires sustained, direct eye contact. Stiffness spreads gradually rather than turning a crowd to stone at once. Breaking eye contact lets the effect fade unless the user has maintained it for an extended period.',
        ],
        abilities: [
            'Switch between human, hybrid, and full basilisk forms.',
            'Use tough scales to resist ordinary blades and blunt impacts.',
            'Deliver paralytic venom through bites or claw wounds; heavier doses take longer to replenish.',
            'Gradually stiffen a nearby target through sustained direct eye contact.',
        ],
        strengths: [
            'Excellent close-range pressure from physical strength, armor, and venom.',
            'The threat of eye contact restricts an opponent’s attention and positioning.',
            'Hybrid and full forms offer different combinations of mobility and reach.',
        ],
        weaknesses: [
            'The gaze needs direct eye contact and has no effect through a wall or on a large unseen area.',
            'Rapid movement, smoke, and attacks from several directions make the gaze hard to maintain.',
            'Venom supplies are finite, and delivering them requires a wound.',
            'Full transformation is bulky; powerful Haki and sufficiently strong weapons can still penetrate the scales.',
        ],
        limits: {
            range: 'The gaze works within about 8 metres. Venom is delivered by direct contact.',
            duration: 'Brief gaze exposure causes temporary stiffness. Longer exposure is harder to achieve and requires uninterrupted concentration.',
            cost: 'Maintaining the gaze, producing venom, and repairing damage all draw on stamina.',
            counterplay: 'Avoid direct eye contact, attack from outside the gaze’s range, and force the user to divide their attention.',
        },
        ratings: { attack: 88, defense: 86, utility: 58 },
        power: 86,
        ratingNotes: 'High attack and defense reflect the transformed body and venom. Short range, limited venom, and the gaze’s setup prevent an automatic win.',
    },
    {
        slug: 'mist-mist-fruit',
        name: 'Mist-Mist Fruit',
        type: 'Logia',
        submittedBy: 'LickTz',
        image: '/images/community/mist-mist-fruit.webp',
        imageCredit: 'Site concept art',
        about: 'Create, control, and become mist, hiding movement in fog banks and slipping through small openings in a dispersed form.',
        overview: [
            'The Mist-Mist Fruit lets the user disperse their body into fine water droplets and generate banks of fog. Its main advantages are concealment, infiltration, and choosing when to become solid enough to strike.',
            'The user can adjust the density of their mist and condense it into light rain or a thin surface frost in cold conditions. These effects do not grant control over the ocean, other people’s bodies, or all nearby water. Becoming mist does not remove the usual Devil Fruit weakness to immersion.',
        ],
        abilities: [
            'Transform the body into mist so ordinary attacks pass through its dispersed shape.',
            'Create fog banks to obscure sight and cover an approach or escape.',
            'Pass through narrow gaps while dispersed, provided there is room for the mist to flow.',
            'Condense generated mist into light rain or, in sufficiently cold air, a thin coating of frost.',
        ],
        strengths: [
            'Excellent infiltration and escape options through openings too small for a solid body.',
            'Can hide allies and disrupt an opponent’s sight across a wide area.',
            'Logia transformation offers strong protection against ordinary physical attacks.',
        ],
        weaknesses: [
            'Strong wind disperses fog and makes maintaining a coherent body more tiring.',
            'Heat evaporates droplets and limits how long dense fog can be sustained.',
            'The fog obstructs allies as well as enemies; Observation Haki can help opponents track the user.',
            'Armament Haki can strike the transformed body, and mist cannot form a solid shield on its own.',
        ],
        limits: {
            range: 'Fine control within about 25 metres. Fog outside that area drifts with the weather.',
            duration: 'A small fog bank can last several minutes in still air; maintaining a large one requires continuous effort.',
            cost: 'Dense fog, fast movement while dispersed, and reforming against strong wind rapidly drain stamina.',
            counterplay: 'Use wind, heat, elevation, or Observation Haki to reduce the value of concealment and force a close engagement.',
        },
        ratings: { attack: 48, defense: 84, utility: 91 },
        power: 70,
        ratingNotes: 'Concealment and mobility earn a high utility score. Low direct damage and weather dependence limit its overall combat rating.',
    },
    {
        slug: 'gamble-gamble-fruit',
        name: 'Gamble-Gamble Fruit',
        type: 'Paramecia',
        submittedBy: 'SunnyGod0',
        image: '/images/community/gamble-gamble-fruit.webp',
        imageCredit: 'Site concept art',
        about: 'Turn an agreed contest into a binding wager: the winner gains a temporary boost, while the loser receives a matching penalty.',
        overview: [
            'The Gamble-Gamble Fruit gives a mutually accepted game a supernatural stake. Before play begins, the user and one opponent must agree on the rules, the reward, the penalty, and the contest’s end condition.',
            'The ability is symmetrical: the user can lose and must accept the same terms. Stakes are limited to temporary physical boosts and corresponding reductions, scaled to the participants’ existing ability. A wager cannot grant an unrelated power, demand someone’s life, or create an unlimited reward.',
        ],
        abilities: [
            'Seal a clearly stated wager after both participants knowingly agree to it.',
            'Attach a temporary boost to strength, speed, or endurance to the agreed victory condition.',
            'Apply a corresponding temporary reduction to the losing participant.',
            'Use a physical contest or a simple game, provided both players understand how its result is decided.',
        ],
        strengths: [
            'Rewards planning, reading an opponent, and choosing a contest suited to the user.',
            'A well-timed boost can help the winner escape, carry an ally, or press an advantage.',
            'The prospect of a fair reward can persuade a stronger opponent to accept a challenge.',
        ],
        weaknesses: [
            'A person who refuses a wager cannot be forced into one.',
            'The user can lose and suffer the agreed penalty.',
            'Ambiguous rules, undisclosed cheating, or outside interference void the supernatural effects.',
            'Only one wager can be active, and already active rewards cannot be stacked with a second game.',
        ],
        limits: {
            range: 'Participants must remain within about 20 metres during the contest; leaving ends it without a reward.',
            duration: 'Contests must finish within ten minutes. Their reward and penalty last no more than three minutes.',
            cost: 'Larger stakes require more stamina, and the user is exposed to the same possible penalty as the opponent.',
            counterplay: 'Refuse unfavorable terms, choose a contest with clear rules, or win the wager on its own terms.',
        },
        ratings: { attack: 64, defense: 42, utility: 86 },
        power: 74,
        ratingNotes: 'The ability can change a matchup, but consent and the risk of losing make its strength highly situational.',
    },
    {
        slug: 'rule-rule-fruit',
        name: 'Rule-Rule Fruit',
        type: 'Paramecia',
        submittedBy: 'RoroHudzy',
        image: '/images/community/rule-rule-fruit.webp',
        imageCredit: 'Site concept art',
        about: 'Establish a small zone governed by clearly announced rules. Everyone inside, including the user, must follow the same restrictions.',
        overview: [
            'The Rule-Rule Fruit creates a bounded area where the user can impose simple physical restrictions. A rule might prevent jumping, slow movement above a declared speed, or reduce gravity for everyone in the zone.',
            'Each rule must be stated aloud and applies equally to the user, allies, and opponents. It cannot order a person to die, rewrite memories, remove a Devil Fruit, or declare the user the winner. Its value lies in building a situation the user has prepared to handle.',
        ],
        abilities: [
            'Establish a visible boundary around a controlled area.',
            'Announce a simple restriction on movement or a physical action within that boundary.',
            'Apply limited environmental changes, such as a modest gravity shift, equally to everyone inside.',
            'With practice, maintain two compatible rules at once; a contradictory rule cancels the setup.',
        ],
        strengths: [
            'Can disrupt a stronger opponent’s preferred movement or attack pattern.',
            'Protects an objective by controlling approaches and slowing pursuit.',
            'Rewards preparation: allies who know the rules can plan around them.',
        ],
        weaknesses: [
            'Every restriction binds the user and allies too.',
            'Rules must be clearly announced before they take effect, giving opponents a chance to react.',
            'Leaving the zone or attacking from outside bypasses its restrictions.',
            'Complex or contradictory rules fail; maintaining the zone demands concentration.',
        ],
        limits: {
            range: 'A zone with a radius of roughly 12 metres, centered on the user when established.',
            duration: 'A rule lasts up to one minute and ends earlier if concentration breaks or the user leaves the zone.',
            cost: 'A second rule sharply increases stamina use. Replacing a rule requires releasing the old one and announcing the new condition.',
            counterplay: 'Leave the boundary, use ranged attacks, interrupt concentration, or exploit the same restrictions against the user.',
        },
        ratings: { attack: 66, defense: 82, utility: 94 },
        power: 84,
        ratingNotes: 'Exceptional control and utility are balanced by a small, stationary zone and rules that can inconvenience their own creator.',
    },
    {
        slug: 'army-army-fruit',
        name: 'Army-Army Fruit',
        type: 'Paramecia',
        submittedBy: 'Oliver L',
        image: '/images/community/army-army-fruit.webp',
        imageCredit: 'Site concept art',
        about: 'Turn non-living objects into small animated soldiers. Each soldier inherits the strengths and weaknesses of its original material.',
        overview: [
            'The Army-Army Fruit lets the user animate touched objects as small soldiers. Steel recruits are durable and heavy, paper scouts are light and fragile, and cloth units can squeeze through spaces that rigid materials cannot.',
            'The soldiers follow the user’s orders but do not gain independent strategic judgment. They retain the mass of their source material, so a scrap cannot become a giant warrior. The user needs suitable objects, time to recruit them, and enough attention to direct the formation.',
        ],
        abilities: [
            'Animate a non-living object by touch and give it a simple soldier-like form.',
            'Preserve the source material’s physical properties, including weight, hardness, and flammability.',
            'Issue shared orders to groups or direct a small number of units more precisely.',
            'Use soldiers for scouting, carrying supplies, building cover, and coordinated close-range attacks.',
        ],
        strengths: [
            'Flexible formations adapt to the available materials and task.',
            'Disposable scouts and carriers keep the user away from immediate danger.',
            'Coordinated units can surround an opponent, distract them, or shield an escape.',
        ],
        weaknesses: [
            'Cannot animate living beings or create material from nothing.',
            'Soldiers inherit their material’s weaknesses: paper burns, metal sinks, and cloth tears.',
            'Large groups follow simple orders and struggle with rapidly changing situations.',
            'Wide-area attacks can remove many units at once, leaving the user exposed.',
        ],
        limits: {
            range: 'Commands reach soldiers within about 30 metres. Units beyond that range stop and await the user’s return.',
            duration: 'Soldiers remain active for up to fifteen minutes; unconsciousness returns them to inert objects.',
            cost: 'Up to twenty small units can follow a shared order. Detailed control is limited to three units at a time.',
            counterplay: 'Target the commander, exploit material weaknesses, or disrupt the formation with broad attacks and uneven terrain.',
        },
        ratings: { attack: 66, defense: 60, utility: 86 },
        power: 68,
        ratingNotes: 'Strong logistics and scouting utility raise its value beyond raw damage. Materials, preparation, and divided attention remain major constraints.',
    },
    {
        slug: 'wind-wind-fruit',
        name: 'Wind-Wind Fruit',
        type: 'Logia',
        submittedBy: 'XXredoniXX',
        image: '/images/community/wind-wind-fruit.webp',
        imageCredit: 'Site concept art',
        about: 'Create, control, and become wind, using air currents for rapid travel, devastating storms, and compressed-air strikes.',
        overview: [
            'The Wind-Wind Fruit lets its user create, control, and transform their body into wind. Existing air currents provide an abundant medium for directing attacks, navigating storms, and moving almost instantaneously between places where wind exists within the fruit’s 5,000-metre range.',
            'The user can gather wind around a limb and condense it under pressure, strengthening a strike from a simple extra push to a punch sent across a city. Larger currents can become destructive typhoons, while precise air control can interrupt an opponent’s breathing. Every attack drains stamina, so the abundance of air does not grant unlimited endurance.',
        ],
        abilities: [
            'Create and control air currents, and transform the body into wind.',
            'Summon powerful typhoons capable of destroying islands within the fruit’s range, at an enormous stamina cost.',
            'Travel almost instantaneously to another place where wind exists within 5,000 metres.',
            'Condense wind around a limb to amplify strikes or project a compressed-air punch across a city.',
            'Control the air around an opponent to stop their breathing while maintaining the effect.',
        ],
        strengths: [
            'Rapid travel allows the user to reposition, escape, or cross large distances within range.',
            'Disrupting an opponent’s breathing creates pressure beyond direct physical attacks.',
            'Control over air currents makes navigating storms much easier.',
        ],
        weaknesses: [
            'Extreme cold slows the wind under the user’s control and hinders the fruit’s abilities without shutting them down completely.',
            'Flames, especially those of the Mera Mera no Mi, can feed on the supplied air and grow to double their size or more, turning the user’s wind against them.',
            'Every attack depletes stamina. Repeated bursts and sustained storms exhaust the user, preventing indefinite use of the power.',
        ],
        limits: {
            range: 'Up to 5,000 metres. Near-instant travel requires wind at the destination and stays within this range.',
            duration: 'Attacks last from 5 seconds to 10 minutes, depending on the technique and available stamina.',
            cost: 'Stamina consumption is enormous. Each attack drains the user, and sustained control of unstable wind cannot continue indefinitely.',
            counterplay: 'Endure or evade attacks until stamina runs low, use extreme cold to hinder control, or turn the supplied air into a liability with flames.',
        },
        ratings: { attack: 96, defense: 88, utility: 97 },
        power: 93,
        ratingNotes: 'Destructive typhoons, compressed-air strikes, and rapid travel earn high attack and utility scores. Wind transformation offers strong defense, but extreme cold, flames, and enormous stamina costs limit sustained performance.',
    },
];

export function communityFruitPath(fruit) {
    return `${COMMUNITY_PATH}${fruit.slug}/`;
}

export function findCommunityFruit(slug) {
    return communityFruits.find(fruit => fruit.slug === slug);
}

export function getCommunityFruitSeo(fruit) {
    const url = siteUrl(communityFruitPath(fruit));
    const description = `${fruit.name}: a fan-made ${fruit.type} concept by ${fruit.submittedBy}. Explore its abilities, limits, strengths, weaknesses, and editorial stats.`;
    return {
        title: `${fruit.name} — Fan-Made Devil Fruit | One Piece Devil Fruits`,
        description,
        canonical: url,
        image: fruit.image ? siteUrl(fruit.image) : undefined,
        jsonLd: {
            '@context': 'https://schema.org',
            '@graph': [
                { '@type': 'BreadcrumbList', itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl('/') },
                    { '@type': 'ListItem', position: 2, name: 'Community fruits', item: siteUrl(COMMUNITY_PATH) },
                    { '@type': 'ListItem', position: 3, name: fruit.name, item: url },
                ] },
                { '@type': 'WebPage', name: `${fruit.name} (fan concept)`, url, description, image: fruit.image ? siteUrl(fruit.image) : undefined, about: { '@type': 'CreativeWork', name: fruit.name, creator: { '@type': 'Person', name: fruit.submittedBy }, description: fruit.about } },
            ],
        },
    };
}

export function validateCommunityFruits(fruits) {
    const errors = [];
    if (!Array.isArray(fruits) || !fruits.length) return ['At least one complete community fruit is required'];
    const slugs = new Set();
    const creators = new Set();
    const names = new Set();
    const text = value => typeof value === 'string' && value.trim().length > 0;
    for (const fruit of fruits) {
        if (!fruit || typeof fruit !== 'object' || Array.isArray(fruit)) {
            errors.push('Every community fruit must be a complete profile object');
            continue;
        }
        const label = fruit.name || fruit.slug || 'Unnamed community fruit';
        for (const field of ['slug', 'name', 'submittedBy', 'about', 'ratingNotes']) {
            if (!text(fruit[field])) errors.push(`${label}: ${field} is required`);
        }
        if (fruit.image && !text(fruit.imageCredit)) errors.push(`${label}: imageCredit is required when artwork is supplied`);
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fruit.slug || '')) errors.push(`${label}: slug must be URL-safe`);
        if (slugs.has(fruit.slug)) errors.push(`${label}: duplicate slug`);
        slugs.add(fruit.slug);
        const creator = String(fruit.submittedBy || '').trim().toLowerCase();
        if (creators.has(creator)) errors.push(`${label}: only one selected concept per creator`);
        creators.add(creator);
        const name = String(fruit.name || '').trim().toLowerCase();
        if (names.has(name)) errors.push(`${label}: duplicate fruit name`);
        names.add(name);
        if (!COMMUNITY_TYPES.includes(fruit.type)) errors.push(`${label}: choose a supported fruit type`);
        for (const [field, minimum] of [['overview', 2], ['abilities', 3], ['strengths', 3], ['weaknesses', 3]]) {
            if (!Array.isArray(fruit[field]) || fruit[field].length < minimum || !fruit[field].every(text)) errors.push(`${label}: ${field} needs at least ${minimum} complete entries`);
        }
        for (const field of ['range', 'duration', 'cost', 'counterplay']) {
            if (!text(fruit.limits?.[field])) errors.push(`${label}: limits.${field} is required`);
        }
        for (const [field, value] of [['power', fruit.power], ['attack', fruit.ratings?.attack], ['defense', fruit.ratings?.defense], ['utility', fruit.ratings?.utility]]) {
            if (!Number.isInteger(value) || value < 0 || value > 100) errors.push(`${label}: ${field} must be an integer from 0 to 100`);
        }
    }
    return errors;
}

export default communityFruits;
