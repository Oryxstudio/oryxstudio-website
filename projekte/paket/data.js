'use strict';
/* Two invented businesses. Every text is [English, German]. Times are minutes after midnight. */
const BIZ = {
salon: {
  id: 'salon', kind: 'staff', name: 'Lokke', what: ['Hair salon', 'Friseur'], owner: 'Maja', accent: '#a8481d', soft: '#f3d5c2',
  addr: ['Kamgade 8, two minutes from the station', 'Kamgade 8, zwei Minuten vom Bahnhof'],
  hours: {2: [540, 1080], 3: [540, 1080], 4: [600, 1200], 5: [540, 1080], 6: [540, 960]},
  res: [{id: 'Maja'}, {id: 'Ilse'}, {id: 'Jonas'}],
  items: [
    {id: 'cut', n: ['Cut and dry', 'Schneiden und Föhnen'], min: 60, p: 58},
    {id: 'colour', n: ['Colour, all over', 'Farbe, komplett'], min: 120, p: 95},
    {id: 'balayage', n: ['Balayage', 'Balayage'], min: 180, p: 145},
    {id: 'gloss', n: ['Toner or gloss', 'Glossing'], min: 60, p: 45}],
  /* day, start, resource, item, name, source */
  seed: [
    [0, 540, 0, 'balayage', 'Clara', 'web'], [0, 780, 0, 'cut', 'Emma', 'wa'], [0, 540, 1, 'cut', 'Lina', 'tel'], [0, 660, 1, 'colour', 'Sophie', 'wa'], [0, 600, 2, 'colour', 'Mia', 'web'], [0, 780, 2, 'cut', 'Leon', 'wa'],
    [1, 540, 0, 'cut', 'Freya', 'wa'], [1, 660, 0, 'colour', 'Ida', 'web'], [1, 600, 1, 'colour', 'Hannah', 'tel'], [1, 780, 2, 'cut', 'Oskar', 'web'],
    [2, 600, 0, 'colour', 'Nele', 'web'], [2, 660, 1, 'balayage', 'Alma', 'wa'], [2, 900, 2, 'cut', 'Jakob', 'wa'],
    [3, 600, 1, 'cut', 'Paula', 'web'], [3, 720, 2, 'colour', 'Greta', 'wa'], [4, 660, 0, 'cut', 'Ella', 'web'], [5, 600, 0, 'gloss', 'Signe', 'wa']],
  who: ['Nora', 'Sara', 'Tom']
},
food: {
  id: 'food', kind: 'tables', name: 'Morvello', what: ['Restaurant', 'Restaurant'], owner: 'Rosa', accent: '#b3301c', soft: '#f6cdbd', dur: 120, max: 8,
  addr: ['Marktstraat 21, next to the old market hall', 'Marktstraat 21, neben der alten Markthalle'],
  hours: {0: [720, 1320], 2: [1020, 1380], 3: [1020, 1380], 4: [1020, 1380], 5: [1020, 1440], 6: [1020, 1440]},
  res: [
    {id: '1', s: 2, x: 34, y: 30}, {id: '2', s: 2, x: 104, y: 30}, {id: '3', s: 2, x: 174, y: 30},
    {id: '4', s: 4, x: 46, y: 112}, {id: '5', s: 4, x: 142, y: 112}, {id: '6', s: 4, x: 238, y: 112},
    {id: '7', s: 6, x: 82, y: 198}, {id: '8', s: 8, x: 232, y: 198}],
  items: [
    {id: 'burrata', n: ['Burrata, tomatoes, basil', 'Burrata, Tomaten, Basilikum'], d: ['Milk', 'Milch'], p: 13, img: 'burrata'},
    {id: 'feta', n: ['Baked feta, grapes, thyme', 'Ofenfeta, Trauben, Thymian'], d: ['Milk', 'Milch'], p: 12, img: 'feta'},
    {id: 'ragu', n: ['Spaghetti, slow beef ragù', 'Spaghetti, Rinderragù'], d: ['Wheat, celery', 'Weizen, Sellerie'], p: 18, img: 'pasta'},
    {id: 'sage', n: ['Pappardelle, mushrooms, sage', 'Pappardelle, Pilze, Salbei'], d: ['Wheat, milk, egg', 'Weizen, Milch, Ei'], p: 17, img: 'sage'},
    {id: 'tira', n: ['Tiramisù', 'Tiramisù'], d: ['Wheat, milk, egg', 'Weizen, Milch, Ei'], p: 8, img: 'tira'}],
  /* day, start, table index, guests, name, source */
  seed: [
    [0, 1080, 0, 2, 'Lukas', 'web'], [0, 1110, 3, 4, 'Berg', 'wa'], [0, 1140, 4, 3, 'Chiara', 'wa'], [0, 1170, 6, 6, 'Peeters', 'tel'], [0, 1230, 1, 2, 'Aisling', 'web'],
    [1, 1110, 1, 2, 'Jonas', 'wa'], [1, 1140, 5, 4, 'De Smet', 'web'], [1, 1170, 7, 8, 'Büro Hartmann', 'web'], [1, 1200, 0, 2, 'Marie', 'wa'],
    [2, 1140, 3, 4, 'Yusuf', 'wa'], [2, 1170, 2, 2, 'Elif', 'web'], [3, 1140, 0, 2, 'Finn', 'web'], [4, 1080, 4, 4, 'Okafor', 'tel'], [5, 1140, 6, 5, 'Carla', 'wa']],
  who: ['Nora', 'Sam', 'Lena']
}};

const HAIR = [
  ['Copper', 'Kupfer', '#bfd0d2', 'none'], ['Redwood', 'Mahagoni', '#c9d6d6', 'hue-rotate(-14deg) brightness(.62) saturate(1.15)'],
  ['Espresso', 'Espresso', '#cfd3c6', 'brightness(.42) saturate(.62)'], ['Honey', 'Honig', '#c4cfe0', 'hue-rotate(14deg) brightness(1.32) saturate(.72)'],
  ['Rose', 'Rosé', '#c8d8d3', 'hue-rotate(-26deg) brightness(1.35) saturate(.5)'], ['Pearl', 'Perle', '#b9c8dc', 'brightness(1.75) saturate(.14)']];
