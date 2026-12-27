// mocks/places/places.js: the places as the mock shows them, a copy of the hub's one table of places (app/home/world/spots.js) as it stood when this was drawn. Only for the picture: a car goes by the table.
// shot: the picture of arriving there, <light>_<shot>.jpg. under, right: its name stands below its mark, or right of it, where the rule would lay it over another. kind: start, station, garage. open: known from the beginning. found: what this pretended driver has found so far
var PLACES = [
  { name: 'The Hub', kind: 'start', at: [0, 0], road: 'down the river', shot: 'hub', open: true, under: true },
  { name: 'Race Circuit', kind: 'start', at: [-1963, -5959], road: 'the racing circuit', shot: 'race', open: true },
  { name: 'Drift Circuit', kind: 'start', at: [-3448, 1686], road: 'the drift circuit', shot: 'drift', open: true },
  { name: 'Long Haul', kind: 'station', at: [1523, 436], road: 'rim road', shot: 'long', found: true },
  { name: 'Halo', kind: 'station', at: [-1447, 346], road: 'rim road', shot: 'halo', found: true },
  { name: 'Last Gas', kind: 'station', at: [827, -1197], road: 'rim road', shot: 'last', found: true, right: true },
  { name: 'Visitors', kind: 'station', at: [1353, -1803], road: 'the narrow way' },
  { name: 'The Workshop', kind: 'garage', at: [2479, -1033], road: 'canyon, west arm' },
  { name: 'North Road', kind: 'station', at: [-715, 2452], road: 'the north-east road' },
  { name: 'South Gap', kind: 'station', at: [-744, -4697], road: 'the south loop' },
  { name: 'East Loop', kind: 'station', at: [-3050, -2555], road: 'the south loop' },
  { name: 'West Climb', kind: 'station', at: [4109, 604], road: 'to the west climb' },
];
