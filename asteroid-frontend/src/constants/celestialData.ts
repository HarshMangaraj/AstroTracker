export interface CelestialInfo {
    id: string;
    name: string;
    type: string;
    description: string;
    distance?: string;
    velocity?: string;
    fact: string;
    color: string;
}

export const CELESTIAL_DATA: Record<string, CelestialInfo> = {
    'sun': { id: 'sun', name: 'Sun', type: 'Star', color: '#f59e0b', description: 'The center of our solar system, a nearly perfect sphere of hot plasma.', fact: 'Makes up 99.86% of the solar system\'s total mass.' },
    'mercury': { id: 'mercury', name: 'Mercury', type: 'Planet', color: '#94a3b8', description: 'The smallest and innermost planet in the Solar System.', distance: '57.9M km from Sun', fact: 'A year on Mercury is only 88 Earth days.' },
    'venus': { id: 'venus', name: 'Venus', type: 'Planet', color: '#fbbf24', description: 'Often called Earth\'s twin because of similar size and structure.', distance: '108.2M km from Sun', fact: 'Hottest planet in our solar system, with surface temperatures up to 471°C.' },
    'earth': { id: 'earth', name: 'Earth', type: 'Planet', color: '#3b82f6', description: 'Our home planet, the only place we know of so far that\'s inhabited by living things.', distance: '149.6M km from Sun', fact: 'The only planet not named after a god.' },
    'mars': { id: 'mars', name: 'Mars', type: 'Planet', color: '#ef4444', description: 'The Red Planet, home to the largest volcano in the solar system.', distance: '227.9M km from Sun', fact: 'Has two moons, Phobos and Deimos.' },
    'jupiter': { id: 'jupiter', name: 'Jupiter', type: 'Planet', color: '#f97316', description: 'The largest planet in the solar system, a massive gas giant.', distance: '778.6M km from Sun', fact: 'Its Great Red Spot is a storm bigger than Earth that has lasted for centuries.' },
    'saturn': { id: 'saturn', name: 'Saturn', type: 'Planet', color: '#eab308', description: 'Adorned with a dazzling, complex system of icy rings.', distance: '1.4B km from Sun', fact: 'Saturn has the most moons in the solar system (146 discovered so far).' },
    'uranus': { id: 'uranus', name: 'Uranus', type: 'Planet', color: '#22d3ee', description: 'An ice giant that rotates at a nearly 90-degree angle from the plane of its orbit.', distance: '2.9B km from Sun', fact: 'First planet discovered with the use of a telescope.' },
    'neptune': { id: 'neptune', name: 'Neptune', type: 'Planet', color: '#6366f1', description: 'The most distant major planet orbiting our Sun, dark, cold and whipped by supersonic winds.', distance: '4.5B km from Sun', fact: 'Neptune was the first planet located through mathematical calculations.' },
    'moon': { id: 'moon', name: 'Moon', type: 'Satellite', color: '#cbd5e1', description: 'Earth\'s only natural satellite, the fifth-largest satellite in the Solar System.', distance: '384,400 km from Earth', fact: 'The Moon is slowly moving away from Earth at about 3.8 cm per year.' },
    'iss': { id: 'iss', name: 'ISS', type: 'Space Station', color: '#38bdf8', description: 'A large spacecraft in orbit around Earth. It serves as a home for international crews.', distance: '408 km from Earth', velocity: '28,000 km/h', fact: 'Completes one orbit every 90 minutes.' },
    'hubble': { id: 'hubble', name: 'Hubble', type: 'Telescope', color: '#94a3b8', description: 'The Hubble Space Telescope has made more than 1.5 million observations.', distance: '547 km from Earth', fact: 'Hubble has the pointing accuracy of a laser beam shined on a dime 322 km away.' },
    'starlink': { id: 'starlink', name: 'Starlink', type: 'Satellite', color: '#0ea5e9', description: 'SpaceX\'s satellite constellation providing global internet coverage.', distance: '550 km from Earth', fact: 'Starlink satellites are designed to de-orbit and burn up in Earth\'s atmosphere.' }
};

export const PLANETS = [
    { name: 'Mercury', color: '#cbd5e1', orbitRadius: 7, speed: 0.2, size: 0.35 },
    { name: 'Venus', color: '#fbbf24', orbitRadius: 10, speed: 0.15, size: 0.55 },
    { name: 'Earth', color: '#3b82f6', orbitRadius: 14, speed: 0.1, size: 0.6 },
    { name: 'Mars', color: '#f87171', orbitRadius: 19, speed: 0.08, size: 0.5 },
    { name: 'Jupiter', color: '#f97316', orbitRadius: 26, speed: 0.05, size: 1.4 },
    { name: 'Saturn', color: '#fcd34d', orbitRadius: 34, speed: 0.03, size: 1.2 },
    { name: 'Uranus', color: '#22d3ee', orbitRadius: 42, speed: 0.02, size: 0.9 },
    { name: 'Neptune', color: '#818cf8', orbitRadius: 50, speed: 0.015, size: 0.85 },
];
