// Official “Sematkan peta” links. The panoramas are served by Google.
// Each stop is only an entry point. No image tiles are downloaded or cached.
export const views = [
  [
    'Pertigaan',
    '!4v1797838019545!6m8!1m7!1s8qHwMM6_BvheW1u5r0hvWw!2m2!1d-7.400919510975182!2d109.1587132046276!3f7!4f0!5f0.4000000000000002',
  ],
  [
    'Utara · 39 m',
    '!4v1797838119874!6m8!1m7!1s8eANkAUGc9mhK3YS4q34Cw!2m2!1d-7.4005746980928!2d109.1587976697783!3f7!4f0!5f0.4000000000000002',
  ],
  [
    'Utara · 68 m',
    '!4v1797838074213!6m8!1m7!1si3TxZZObXn03g0-FkDZOCg!2m2!1d-7.400310769925234!2d109.1588313288278!3f7!4f0!5f0.4000000000000002',
  ],
  [
    'Selatan · 35 m',
    '!4v1797838118868!6m8!1m7!1sOERzzgtcqs-hyBUQJmo5sQ!2m2!1d-7.401221742976388!2d109.1587121159254!3f187!4f0!5f0.4000000000000002',
  ],
  [
    'Selatan · 65 m',
    '!4v1797838073328!6m8!1m7!1sgVM4PS6OyvUqdsSvuoIeeQ!2m2!1d-7.401499634939596!2d109.1586701101691!3f187!4f0!5f0.4000000000000002',
  ],
  [
    'Barat · 33 m',
    '!4v1797838131189!6m8!1m7!1stoPWM5asMheEQrpclL6xCg!2m2!1d-7.400859052959554!2d109.1584011101168!3f280!4f0!5f0.4000000000000002',
  ],
  [
    'Barat · 74 m',
    '!4v1797838073620!6m8!1m7!1siKpywOTqz8NdrKaBJ7IZHg!2m2!1d-7.400791993117866!2d109.1580377561719!3f280!4f0!5f0.4000000000000002',
  ],
].map(([name, pb], i) => {
  const [, lat, lng, h] = pb.match(/!1d(-?[\d.]+)!2d([\d.]+)!3f(\d+)/);
  return {
    i,
    name,
    url: 'https://www.google.com/maps/embed?pb=' + pb,
    x: (lng - 109.1586991) * 110398,
    z: (-7.4009092 - lat) * 110593,
    open:
      'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=' +
      lat +
      '%2C' +
      lng +
      '&heading=' +
      h +
      '&pitch=0&fov=90',
  };
});
export function showStreet(i) {
  const v = views[i];
  document.getElementById('stop').value = i;
  const frame = document.getElementById('pano');
  frame.title = 'Street View • ' + v.name;
  frame.src = v.url;
  document.getElementById('openMap').href = v.open;
}
