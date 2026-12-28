(function () {
  "use strict";
  const root = document.getElementById("tasting");
  if (!root) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const coffees = [
    {
      name: "Guji Bloom", origin: "Ethiopia", roast: "Light",
      fruit: "Mandarin", finish: "Jasmine", body: "Light & silky",
      notes: "Mandarin and jasmine with a lingering sweetness of wild honey.",
      hue: "#f9e6cb"
    },
    {
      name: "Huila Cacao", origin: "Colombia", roast: "Medium",
      fruit: "Cherry", finish: "Dark chocolate", body: "Rich & round",
      notes: "A burst of cherry gives way to dark chocolate and toasted almond.",
      hue: "#f4ded4"
    },
    {
      name: "Nyeri Ruby", origin: "Kenya", roast: "Light",
      fruit: "Blackcurrant", finish: "Grapefruit", body: "Bright & juicy",
      notes: "Blackcurrant and grapefruit, softened by a touch of cane sugar.",
      hue: "#f0e1e6"
    }
  ];
  const photos = {
    "Mandarin": "mandarin", "Cherry": "cherry", "Blackcurrant": "currant",
    "Jasmine": "jasmine", "Dark chocolate": "chocolate", "Grapefruit": "grapefruit"
  };
  const prompts = [
    ["Find your <em>coffee.</em>", "Which fruit would you reach for first?", "Fruits"],
    ["Pick a <em>finish.</em>", "Which flavour would you like to linger?", "Finish"],
    ["One last <em>sip.</em>", "Which feeling do you prefer in your cup?", "Texture"]
  ];
  const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#arr"/></svg>';
  const answers = [];

  // A small botanical plate for each tasting note. The gradients and stippling
  // live inside each drawing so the room works without any image requests.
  const repeat = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join("");
  let plateNumber = 0;
  window.sovaBotanical = illustration;
  function illustration(name) {
    const id = photos[name] || name;
    if (!Object.values(photos).includes(id)) return "";
    const prefix = id + "-" + ++plateNumber;
    const paint = key => 'url(#taste-' + prefix + '-' + key + ')';
    const radial = (name, palette, cx = .32, cy = .23, r = .8) => `
      <radialGradient id="taste-${prefix}-${name}" cx="${cx}" cy="${cy}" r="${r}">
        ${palette.map((color,i) => `<stop offset="${i/(palette.length-1)}" stop-color="${color}"/>`).join("")}
      </radialGradient>`;
    const leaf = position => `
      <g transform="${position}">
        <path d="M0 0Q12 -37 89 -28Q39 19 0 0" fill="${paint('green')}"/>
        <path d="M0 0Q28 -12 89 -28Q39 19 0 0" fill="#062a19" opacity=".36"/>
        <path d="M-7 4Q32 -15 84 -27${repeat(6,i => `M${8+i*9} ${-3-i*3}q2 -6 12 -14m-12 14q15 -1 21 3`)}" fill="none" stroke="#b0bd66" stroke-width=".75"/>
      </g>`;
    let defs = radial('green', ['#9bb452','#4c771e','#103b22']);
    let plate = "";
    if (id === "mandarin" || id === "grapefruit") {
      const orange = id === "mandarin";
      defs += radial("skin", orange ? ["#ffe48b","#ffaf22","#ff7901","#dc4304","#8b2304"] : ["#ffe8a8","#ffbc58","#e64a17"]);
      if (orange) {
        plate = `
          <ellipse cx="127" cy="151" rx="103" ry="87" fill="${paint('skin')}"/>
          <ellipse cx="127" cy="151" rx="102" ry="86" fill="${paint('dots')}" opacity=".33"/>
          <ellipse cx="119" cy="80" rx="24" ry="8" fill="#cf570d" opacity=".56"/>
          <path d="M120 82Q114 52 129 29" stroke="#433119" stroke-width="7" fill="none"/>
          <path fill="#505b15" d="M119 69l10 9 10 2-15 1-3 7-6-6-16 1 13-6-5-6z"/>
          ${leaf("translate(121 56) rotate(2) scale(1.38)")}
          ${leaf("translate(119 51) rotate(213) scale(.87)")}
        `;
      } else {
        defs += radial("flesh",["#ff9064","#fa5348","#db223c","#ff7761"]);
        plate = `
          <circle cx="130" cy="133" r="108" fill="${paint('skin')}"/>
          <circle cx="130" cy="133" r="99" fill="#fff3c9"/>
          ${repeat(11, i => `
            <g transform="translate(130 133) rotate(${32.727*i})">
              <path d="M-2 -12Q-5 -11 -25 -84Q-2 -96 24 -86Q8 -16 2 -10Z" fill="${paint('flesh')}"/>
              ${repeat(14,j => `<ellipse cx="${j%2 ? 2 : -1}" cy="${-32-(j*13)%45}" rx="1.15" ry="${6+j%5}" transform="rotate(${2*j-13})" fill="#ffe5aa" opacity="${(j%4+1)/10}"/>`)}
            </g>`)}
          <circle cx="130" cy="133" r="91" fill="${paint('dots')}" opacity=".18"/>
        `;
      }
    } else if (id === "cherry" || id === "currant") {
      const cherry = id === "cherry";
      defs += radial("berry", cherry ? ["#fc7963","#da1d20","#a5081c","#5c0519","#290818","#890d25"] : ["#867fa8","#474164","#211734","#120e21","#28233b"]);
      const berry = position => `
        <g transform="${position}">
          <path d="M1 -45C39 -58 59 -18 51 10C44 40 24 54 0 56C-35 55 -57 22 -53 -9C-49 -42 -21 -54 1 -45" fill="${paint('berry')}"/>
          <path d="M-40 -16Q-35 -36 -16 -36Q-35 -21 -37 -6Z" fill="#fff8ed" opacity=".72"/>
          <ellipse cx="-25" cy="-19" rx="5" ry="8" transform="rotate(28 -25 -19)" fill="#ffefdf" opacity=".38"/>
          <path d="M16 43Q37 32 42 13Q40 39 16 43" fill="#ffbfa3" opacity=".24"/>
          ${cherry ? '<path d="M-18 -43Q2 -50 13 -42Q-6 -30 -18 -43" fill="#660c13"/>' :
            '<path d="M15 12l6 7 8 -3-4 10 3 7-10 -4-9 3 3-9-5-5 9 1Z" fill="#150e0c" stroke="#735433" stroke-width="1.6"/>'}
        </g>`;
      plate = cherry ? `
        ${berry("translate(71 164) rotate(16)")}
        ${berry("translate(170 180) scale(1.13) rotate(-15)")}
        <path d="M79 124Q117 69 161 19Q154 80 155 135M161 19l3 -10" fill="none" stroke="#636217" stroke-width="5" stroke-linecap="round"/>
        ${leaf("translate(160 21) rotate(62) scale(1.14)")}
        ${leaf("translate(146 37) rotate(184) scale(1.14)")}
      ` : `
        <path d="M187 14Q101 44 99 203M131 64L58 117M125 70Q223 97 196 172" fill="none" stroke="#735426" stroke-width="4"/>
        ${leaf("translate(141 46) rotate(186) scale(1.25)")}
        ${leaf("translate(147 39) rotate(52) scale(1.19)")}
        ${["78 111 .71", "148 96 .66", "196 147 .72", "118 202 .69", "65 166 .71", "134 150 .87"].map((p,i) => {
          const [x,y,s] = p.split(" ");
          return berry(`translate(${x} ${y}) scale(${s}) rotate(${i*11-32})`);
        }).join("")}
      `;
    } else if (id === "jasmine") {
      defs += radial("petal",["#fffef4","#fffffa","#e1d8b8","#a49772"],.3,.44,.79);
      const flower = position => `
        <g transform="${position}">
          ${repeat(7,i => `
            <g transform="rotate(${51.43*i})">
              <path d="M0 0C-58 -58 -7 -107 5 -100C54 -66 13 -23 0 0" fill="${paint('petal')}" stroke="#b6ab8d" stroke-width=".65"/>
              <path d="M0 -4Q15 -52 4 -85Q10 -62 0 -4" fill="#d3c6a8"/>
            </g>`)}
          <circle r="12" fill="#b57d0e"/>
          ${repeat(8,i => `<circle cx="0" cy="-10" r="4" fill="#ffd44b" transform="rotate(${45*i})"/>`)}
        </g>`;
      plate = `
        ${leaf("translate(130 148) rotate(154) scale(1.7 2.4)")}
        ${leaf("translate(123 127) rotate(-21) scale(1.65 2.5)")}
        ${leaf("translate(117 136) rotate(56) scale(1.65 2.5)")}
        ${flower("translate(173 167) rotate(20) scale(.74)")}
        ${flower("translate(105 102) scale(.92)")}`;
    } else {
      defs += radial("cacao",["#b4724d","#76371f","#471d13","#2f140b"]);
      const square = transform => `
        <g transform="${transform}">
          <path d="M0 0H114V92L99 112H-14V19Z" fill="#2c120b"/>
          <path d="M-14 19L0 0V92L-14 112Z" fill="#74361d"/>
          <path d="M0 0H114V92H0Z" fill="${paint('cacao')}"/>
          <path d="M9 8H106L93 20H21L21 72L9 82Z" fill="#bf7c54"/>
          <path d="M106 8V82H9L21 72H93V20Z" fill="#2d1008"/>
          <path d="M21 20H93V72H21Z" fill="${paint('cacao')}"/>
          <path d="M0 0H114V92H0Z" fill="${paint('dots')}" opacity=".22"/>
        </g>`;
      plate = square("translate(128 14) rotate(26)") + square("translate(17 96) rotate(-23)") + square("translate(124 115) rotate(13)") +
        '<path d="M53 215l15-8 6 13-8 10ZM228 92l12-11-1 17ZM90 212l8 9-14-1ZM53 45l16 2-7 12Z" fill="#442215"/>';
    }
    return `<svg viewBox="0 0 260 260" class="taste-${id}" aria-hidden="true">
      <defs>${defs}
        <pattern id="taste-${prefix}-dots" width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="3" r="1" fill="#813100"/><circle cx="7" cy="6" r=".75" fill="#823a0b"/>
          <circle cx="3" cy="2" r=".85" fill="#ffedcb"/><circle cx="8" cy="5" r=".6" fill="#ffedcb"/>
        </pattern>
      </defs>${plate}
    </svg>`;
  }

  function choice(index, position) {
    const {fruit, finish, body} = coffees[index];
    const pair = answers.length === 2;
    const note = answers.length === 0 ? fruit : finish;
    return `
      <button class="taste-choice" type="button" data-choice="${index}" style="--position:${position}">
        <span class="taste-art" aria-hidden="true">
          <span class="taste-float">${pair ? illustration(fruit) + illustration(finish) : illustration(note)}</span>
        </span>
        <span class="taste-caption">
          ${pair ? body : note}
          <svg viewBox="0 0 180 58" preserveAspectRatio="none" aria-hidden="true">
            <path pathLength="1" d="M130 4C89 -4 3 9 3 32C3 63 178 64 177 25C176 4 70 -2 30 16"/>
          </svg>
        </span>
        ${pair ? `<span class="taste-detail">${fruit} &amp; ${finish.toLowerCase()}</span>` : ""}
        <span class="taste-arrow">${arrow}</span>
      </button>`;
  }

  function recommendation(index) {
    const bean = coffees[index];
    const [first, last] = bean.name.split(" ");
    return `
      <div class="taste-result">
        <div class="taste-art" aria-hidden="true"><span class="taste-float">${illustration(bean.fruit)}</span></div>
        <div class="taste-copy">
          <div class="taste-detail">${bean.origin} &nbsp; / &nbsp; ${bean.roast} roast</div>
          <h2 id="taste-title" tabindex="-1"><span class="taste-sr">Your coffee match is </span>${first} <em>${last}</em></h2>
          <p>${bean.notes}</p>
          <button type="button" class="cta" data-match="${index}">Explore ${bean.name} ${arrow}</button>
        </div>
        <div class="taste-art" aria-hidden="true"><span class="taste-float">${illustration(bean.finish)}</span></div>
      </div>`;
  }

  function question() {
    const [title, prompt] = prompts[answers.length];
    return `
      <div class="taste-copy">
        <h2 id="taste-title" tabindex="-1" aria-describedby="taste-prompt">${title}</h2>
        <p id="taste-prompt">${prompt}</p>
      </div>
      <div class="taste-choices" role="group" aria-labelledby="taste-prompt">
        ${(answers.length === 2 ? answers : [0, 1, 2]).map(choice).join("")}
      </div>`;
  }

  function render(restoreFocus) {
    // Two notes from one coffee settle the match. Split votes get a texture tie-break.
    const count = answers.length;
    const match = count === 3 || (count === 2 && answers[0] === answers[1]);
    const index = answers[count - 1];
    root.style.setProperty("--taste-paper", match ? coffees[index].hue : ["#faf0dc", "#f6e8e0", "#f3eddb"][count]);
    root.innerHTML = `
      <div class="taste-bar">
        <span class="label">Tasting room</span>
        <a href="#shop">All coffees ${arrow}</a>
      </div>
      <div class="taste-stage">${match ? recommendation(index) : question()}</div>
      <div class="taste-bar taste-controls">
        ${count ? `<button type="button" data-back>${arrow} Back</button>` : ""}
        <span class="taste-detail">${match ? "Your match" : `0${count + 1} &nbsp; / &nbsp; ${prompts[count][2]}`}</span>
        ${count ? '<button type="button" data-reset>Start over</button>' : ""}
      </div>`;
    if (restoreFocus) root.querySelector("h2").focus({ preventScroll: true });
  }

  root.setAttribute("aria-labelledby", "taste-title");
  render(false);

  root.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    const data = button.dataset;
    if ("match" in data) return window.showCoffee(Number(data.match));
    if ("choice" in data) answers.push(Number(data.choice));
    else if ("back" in data) answers.pop();
    else if ("reset" in data) answers.length = 0;
    else return;
    render(true);
  });

  // Keep idle work in CSS. Update the three depth planes only while scrolling.
  let frame = 0;
  let visible = false;
  function position() {
    frame = 0;
    const bounds = root.getBoundingClientRect();
    const range = innerHeight + bounds.height;
    const depth = Math.max(-1, Math.min(1, (2 * bounds.top + bounds.height - innerHeight) / range));
    root.style.setProperty("--depth", depth.toFixed(4));
  }
  function scroll() {
    if (visible && !frame && !reduced.matches) frame = requestAnimationFrame(position);
  }
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      root.classList.toggle("taste-live", visible);
      scroll();
    });
    observer.observe(root);
    root.classList.add("taste-observed");
  } else {
    visible = true;
    root.classList.add("taste-live");
    scroll();
  }
  window.addEventListener("scroll", scroll, {passive:true});
  window.addEventListener("resize", scroll);
})();
