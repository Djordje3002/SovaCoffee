(() => {
  'use strict'
  const coffees = [
    {
      name: 'Guji Bloom', origin: 'Ethiopia', price: 22, roast: 'Light', process: 'Washed',
      notes: 'Mandarin, jasmine, wild honey',
      description: 'A delicate cup from Guji. Jasmine rises first, followed by mandarin and a honey finish. Let it cool a little to bring out the citrus.'
    },
    {
      name: 'Huila Cacao', origin: 'Colombia', price: 19, roast: 'Medium', process: 'Natural',
      notes: 'Cherry, dark chocolate, almond',
      description: 'A round, syrupy coffee from Huila. Ripe cherry brightens the first sip. Dark chocolate and toasted almond linger, especially with a splash of milk.'
    },
    {
      name: 'Nyeri Ruby', origin: 'Kenya', price: 24, roast: 'Light', process: 'Washed',
      notes: 'Blackcurrant, grapefruit, cane sugar',
      description: 'Blackcurrant and pink grapefruit give this Nyeri coffee its juicy character. A slow pour brings out a soft cane sugar sweetness as the cup cools.'
    }
  ]
  window.sovaCoffees = coffees
  const grinds = ['Whole bean', 'Filter', 'Espresso']
  const shop = document.getElementById('shop')
  const bag = document.getElementById('bag')
  const count = document.getElementById('count')
  const dialog = document.createElement('dialog')
  dialog.id = 'sova-drawer'
  dialog.setAttribute('aria-labelledby', 'sv-title')
  document.body.append(dialog)
  bag.setAttribute('aria-haspopup', 'dialog')
  shop.setAttribute('aria-labelledby', 'sv-heading')
  const price = value => '€' + value
  const photo = c => 'assets/' + c.origin.toLowerCase() + '.jpg'
  const icon = d => '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="' + d + '"/></svg>'
  const plus = icon('M3 10h14M10 3v14')
  const arrow = icon('M2 10h15m-6-6 6 6-6 6')
  const close = icon('M4 4l12 12M4 16 16 4')
  shop.innerHTML = `
    <div class="sv-heading">
      <h2 id="sv-heading">The <em>roast</em> list.</h2>
      <span class="sv-small">Three single origins &nbsp; · &nbsp; 250 g each</span>
    </div>
    <div class="sv-grid">${coffees.map((c,i) => `
      <article class="sv-card" style="--sv-delay:${i * 85}ms">
        <button class="sv-open" type="button" aria-haspopup="dialog" aria-label="View ${c.name}, ${c.origin}, ${price(c.price)}">
          <span class="sv-photo"><img loading="lazy" decoding="async" src="${photo(c)}" width="640" height="800" alt=""></span>
          <span class="sv-topline sv-small">${c.origin} &nbsp; / &nbsp; ${c.roast} roast</span>
          <span class="sv-name">${c.name}</span>
        </button>
        <button type="button" class="sv-quick" aria-label="Add ${c.name} whole bean to bag for ${price(c.price)}" title="Add 250 g of whole beans">
          ${price(c.price)} <span>${plus}</span>
        </button>
        <span class="sv-notes">${c.notes}</span>
      </article>`).join('')}
    </div>`
  shop.querySelectorAll('.sv-card').forEach((el,i) => {
    const frame=el.querySelector('.sv-photo')
    frame.addEventListener('pointermove',event=>{
      if(event.pointerType!=='mouse')return
      const box=frame.getBoundingClientRect()
      frame.style.setProperty('--ry',((event.clientX-box.left)/box.width-.5)*14+'deg')
      frame.style.setProperty('--rx',(.5-(event.clientY-box.top)/box.height)*12+'deg')
    })
    frame.addEventListener('pointerleave',()=>{
      frame.style.removeProperty('--rx')
      frame.style.removeProperty('--ry')
    })
    el.querySelector('.sv-open').onclick = () => showCoffee(i)
    el.querySelector('.sv-quick').onclick = () => add(i, 0, 1)
  })
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    shop.classList.add('sv-pre')
    const reveal = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        shop.classList.remove('sv-pre')
        reveal.disconnect()
      }
    }, {rootMargin: '0px 0px -5% 0px'})
    reveal.observe(shop)
  }

  // Fixed product and grind slots prevent stored values from becoming markup.
  const key = 'sova.shop.bag.v1'
  const limit = 99
  const read = () => {
    let saved
    try { saved = JSON.parse(localStorage.getItem(key)) } catch {}
    return Array.from({length: coffees.length * grinds.length}, (_,k) => {
      const n = saved?.[k]
      return Number.isInteger(n) && n > 0 ? Math.min(n, limit) : 0
    })
  }
  let items = read()
  const total = () => items.reduce((sum, n, k) => sum + coffees[Math.floor(k / grinds.length)].price * n, 0)
  function update() {
    count.textContent = items.reduce((sum,n) => sum + n, 0)
  }
  function save() {
    try { localStorage.setItem(key, JSON.stringify(items)) } catch {}
    update()
  }
  update()
  bag.onclick = () => cart()
  window.addEventListener('storage', e => {
    if (e.key !== key && e.key !== null) return
    items = read()
    update()
    if (dialog.open && ['cart', 'review', 'empty'].includes(dialog.dataset.view)) cart()
  })
  function add(i, grind, n) {
    const slot = i * grinds.length + grind
    if (items[slot] + n > limit) {
      return cart('', '<p class="sv-notice" role="status">You can have up to 99 bags of each coffee and grind. Your bag is unchanged.</p>')
    }
    items[slot] += n
    save()
    cart()
  }

  function panel(view, title, body, actions, back = '', focus = '') {
    const offset = focus ? dialog.querySelector('.sv-scroll')?.scrollTop : 0
    dialog.dataset.view = view
    dialog.innerHTML = `
      <div class="sv-panel">
        <div class="sv-bar">
          ${back ? `<button type="button" data-act="${back}" aria-label="Back to bag">${arrow}</button>` : ''}
          <h2 id="sv-title" tabindex="-1">${title}</h2>
          <button type="button" data-act="close" aria-label="Close">${close}</button>
        </div>
        <div class="sv-scroll">${body}</div>
        <div class="sv-actions">${actions}</div>
      </div>`
    if (!dialog.open) dialog.showModal()
    const scroll = dialog.querySelector('.sv-scroll')
    scroll.scrollTop = offset || 0
    const target = focus && dialog.querySelector(focus)
    ;(target && !target.disabled ? target : dialog.querySelector('#sv-title')).focus({preventScroll:true})
  }
  const button = (action, label) => `<button type="button" class="sv-primary" data-act="${action}">${label}${arrow}</button>`
  const stepper = (n,name,id='') => `<div class="sv-qty">
    <button type="button" data-act="less" data-k="${id}" aria-label="Decrease ${name} quantity" ${n === 1 ? 'disabled' : ''}>−</button>
    <output aria-live="polite">${n}</output>
    <button type="button" data-act="more" data-k="${id}" aria-label="Increase ${name} quantity" ${n === limit ? 'disabled' : ''}>+</button>
  </div>`
  let selected, quantity, grind
  function showCoffee(i = 0) {
    const c = coffees[i]
    if (!Number.isInteger(i) || !c) return
    selected = i
    quantity = 1
    grind = 0
    panel('detail', c.name, `
      <div class="sv-detail">
        <img src="${photo(c)}" alt="${c.name} coffee bag">
        <div class="sv-small">${c.origin} &nbsp; / &nbsp; ${c.process} &nbsp; / &nbsp; ${c.roast} roast</div>
        <p>${c.description}</p>
        <fieldset><legend class="sv-small">Grind &nbsp; · &nbsp; 250 g</legend>
          ${grinds.map((g,k) => `<label><input type="radio" name="grind" value="${k}" ${k === 0 ? 'checked' : ''}><span>${g}</span></label>`).join('')}
        </fieldset>
      </div>`, stepper(quantity, c.name) + button('add', 'Add to bag · ' + price(c.price)))
  }
  window.showCoffee = showCoffee
  dialog.onchange = e => {
    if (e.target.name === 'grind') grind = Number(e.target.value)
  }
  function lines(edit) {
    return items.map((n,k) => {
      if (!n) return ''
      const c = coffees[Math.floor(k / grinds.length)]
      const grindName = grinds[k % grinds.length]
      const name = c.name + ', ' + grindName
      return `<div class="sv-item">
        <img src="${photo(c)}" alt="">
        <div><h3>${c.name}</h3>
        <div class="sv-notes">${grindName} · ${edit ? '' : n + ' × '}250 g</div>
        ${edit ? stepper(n, name, k) : ''}</div>
        <div>${price(n * c.price)}
        ${edit ? `<button type="button" data-act="remove" data-k="${k}" aria-label="Remove ${name}">Remove</button>` : ''}</div>
      </div>`
    }).join('')
  }
  const summary = () => `<div class="sv-total">Subtotal <span>${price(total())}</span></div>`
  const browse = button('browse','Explore coffees')
  function cart(focus = '', notice = '') {
    if (!total()) {
      panel('empty', 'Your bag', '<p class="sv-message">Your bag is empty.</p>', browse)
      return
    }
    panel('cart','Your bag', notice + lines(true),
      summary() + button('review', 'Demo checkout') + '<button type="button" class="sv-link" data-act="browse">Keep shopping</button>', '', focus)
  }
  function review() {
    panel('review','Review order', lines(false) +
      '<p class="sv-notice">This is a demo checkout. No payment will be taken and no coffee will be shipped.</p>',
      summary() + button('complete', 'Complete demo order'), 'cart')
  }
  dialog.onclick = e => {
    if (e.target === dialog) return dialog.close()
    const el = e.target.closest('button[data-act]')
    if (!el) return
    const {act,k} = el.dataset
    if (act === 'close') return dialog.close()
    if (act === 'browse') {
      dialog.close()
      shop.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'})
      shop.querySelector('.sv-open').focus({preventScroll:true})
    }
    if (act === 'cart') cart()
    if (act === 'add') add(selected, grind, quantity)
    if (act === 'review') review()
    if (act === 'complete') {
      items.fill(0)
      save()
      panel('done', 'Demo complete', '<p class="sv-message">Thanks for exploring Sova.</p><p class="sv-notice">Your demo bag has been cleared. No payment or shipment was made.</p>', browse)
    }
    if (act === 'remove') {
      items[k] = 0
      save()
      cart()
    }
    if (act === 'more' || act === 'less') {
      const delta = act === 'more' ? 1 : -1
      const adjust = n => Math.max(1, Math.min(limit, n + delta))
      if (k === '') {
        quantity = adjust(quantity)
        const group = el.closest('.sv-qty')
        group.querySelector('output').textContent = quantity
        group.querySelector('[data-act="less"]').disabled = quantity === 1
        group.querySelector('[data-act="more"]').disabled = quantity === limit
        if (el.disabled) group.querySelector('button:enabled').focus()
        dialog.querySelector('.sv-primary').innerHTML = 'Add to bag · ' + price(quantity * coffees[selected].price) + arrow
      } else {
        items[k] = adjust(items[k])
        save()
        const next = items[k] === 1 ? 'more' : items[k] === limit ? 'less' : act
        cart(`[data-act="${next}"][data-k="${k}"]`)
      }
    }
  }
})()

