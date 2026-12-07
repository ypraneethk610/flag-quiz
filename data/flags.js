window.TOPICS = window.TOPICS || [];

const FLAG_LIST = {
  easy: `
    in:India|us:United States|gb:United Kingdom|fr:France|cn:China|
    ru:Russia|de:Germany|it:Italy|es:Spain|jp:Japan|br:Brazil|ca:Canada|
    au:Australia|mx:Mexico|ar:Argentina|pt:Portugal|nl:Netherlands|
    se:Sweden|no:Norway|ch:Switzerland|tr:Turkey|eg:Egypt|sa:Saudi Arabia|
    kr:South Korea|za:South Africa|ng:Nigeria|ie:Ireland|gr:Greece|
    pl:Poland|ua:Ukraine|pk:Pakistan|bd:Bangladesh|id:Indonesia|
    th:Thailand|ae:United Arab Emirates|il:Israel|ir:Iran|cu:Cuba|
    nz:New Zealand|ke:Kenya
  `,
  medium: `
    dz:Algeria|tn:Tunisia|al:Albania|at:Austria|my:Malaysia|ve:Venezuela|
    co:Colombia|pe:Peru|cl:Chile|uy:Uruguay|py:Paraguay|bo:Bolivia|
    ec:Ecuador|cr:Costa Rica|pa:Panama|do:Dominican Republic|jm:Jamaica|
    ht:Haiti|dk:Denmark|fi:Finland|is:Iceland|be:Belgium|hu:Hungary|
    cz:Czechia|sk:Slovakia|ro:Romania|bg:Bulgaria|hr:Croatia|rs:Serbia|
    ba:Bosnia and Herzegovina|si:Slovenia|lt:Lithuania|lv:Latvia|
    ee:Estonia|by:Belarus|md:Moldova|ge:Georgia|am:Armenia|az:Azerbaijan|
    kz:Kazakhstan|uz:Uzbekistan|af:Afghanistan|iq:Iraq|sy:Syria|
    jo:Jordan|lb:Lebanon|kw:Kuwait|qa:Qatar|om:Oman|ye:Yemen|
    lk:Sri Lanka|np:Nepal|mm:Myanmar|kh:Cambodia|la:Laos|vn:Vietnam|
    ph:Philippines|sg:Singapore|mn:Mongolia|kp:North Korea|tw:Taiwan|
    ma:Morocco|ly:Libya|sd:Sudan|et:Ethiopia|tz:Tanzania|ug:Uganda|
    zm:Zambia|zw:Zimbabwe|ao:Angola|mz:Mozambique|cm:Cameroon|cd:DR Congo
  `,
  hard: `
    ad:Andorra|ag:Antigua and Barbuda|bs:Bahamas|bh:Bahrain|bb:Barbados|
    bz:Belize|bj:Benin|bt:Bhutan|bw:Botswana|bn:Brunei|bf:Burkina Faso|
    bi:Burundi|cv:Cabo Verde|cf:Central African Republic|td:Chad|
    km:Comoros|cg:Republic of the Congo|ci:Côte d'Ivoire|cy:Cyprus|
    dj:Djibouti|dm:Dominica|sv:El Salvador|gq:Equatorial Guinea|
    er:Eritrea|sz:Eswatini|fj:Fiji|ga:Gabon|gm:Gambia|gh:Ghana|
    gd:Grenada|gt:Guatemala|gn:Guinea|gw:Guinea-Bissau|gy:Guyana|
    hn:Honduras|ki:Kiribati|kg:Kyrgyzstan|ls:Lesotho|lr:Liberia|
    li:Liechtenstein|lu:Luxembourg|mg:Madagascar|mw:Malawi|mv:Maldives|
    ml:Mali|mt:Malta|mh:Marshall Islands|mr:Mauritania|mu:Mauritius|
    fm:Micronesia|mc:Monaco|me:Montenegro|na:Namibia|nr:Nauru|
    ni:Nicaragua|ne:Niger|mk:North Macedonia|pw:Palau|
    pg:Papua New Guinea|rw:Rwanda|kn:Saint Kitts and Nevis|
    lc:Saint Lucia|vc:Saint Vincent and the Grenadines|ws:Samoa|
    sm:San Marino|st:São Tomé and Príncipe|sn:Senegal|sc:Seychelles|
    sl:Sierra Leone|sb:Solomon Islands|so:Somalia|ss:South Sudan|
    sr:Suriname|tj:Tajikistan|tl:Timor-Leste|tg:Togo|to:Tonga|
    tt:Trinidad and Tobago|tm:Turkmenistan|tv:Tuvalu|vu:Vanuatu|
    va:Vatican City|ps:Palestine
  `
};

// Turns "in:India|us:United States" into a list of objects
function parseList(text, level) {
  return text.split("|").map(entry => {
    const [code, name] = entry.trim().split(":");
    return { id: code, code: code, name: name, level: level };
  });
}

const flagURL = item => `https://flagcdn.com/w320/${item.id}.png`;
const flagImg = item => `<img src="${flagURL(item)}" alt="Flag">`;

TOPICS.push({
  id: "flags",
  name: "Flags",
  items: [
    ...parseList(FLAG_LIST.easy, "easy"),
    ...parseList(FLAG_LIST.medium, "medium"),
    ...parseList(FLAG_LIST.hard, "hard")
  ],
  imageURL: flagURL,
  reviewHTML: item => flagImg(item) + `<span>${item.name}</span>`,
  types: [
    {
      id: "flag-to-name",
      title: "Guess the country",
      hint: "See a flag, pick the country name",
      layout: "list",
      promptHTML: item => flagImg(item),
      optionHTML: item => item.name
    },
    {
      id: "name-to-flag",
      title: "Guess the flag",
      hint: "See a country name, pick its flag",
      layout: "grid",
      promptHTML: item => `<div class="name">${item.name}</div>`,
      optionHTML: item => flagImg(item)
    }
  ]
});
