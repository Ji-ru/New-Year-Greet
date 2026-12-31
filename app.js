/* Open for 2027: two taps. The first unwraps the gift and the bears push the lid open; the second lets them out at midnight. */
(function () {
  // ===== YOUR GALLERY LINK: paste it between the quotes, then save. Empty means no key and no gallery. =====
  const GALLERY_LINK = 'https://our-little-garden-virid.vercel.app';

  const $ = (id) => document.getElementById(id);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = (a, b) => a + Math.random() * (b - a);

  let stage = 0;            // 0 wrapped, 1 ribbon off, 2 lid off, 3 open
  let busy = false;
  let three = null;         // set up below, stays null if the phone cannot draw 3D

  const COPY = [
    ['Something for you, my girl', 'tap the gift', 'Pull the ribbon'],
    ['Almost midnight', 'did you hear that?', 'Lift the lid'],
    ['Wait, who is in there?', 'tap to let them out', 'Let them out!'],
    ['', '', '']
  ];

  let opened = false;       // true once the box has finished opening
  let calReady = false;     // true once Teddy is standing by the calendar
  let torn = false;         // true once December 31 is off
  let plays = 0;            // counts re-wraps, so an old timer cannot tear the new page

  // "Happy New Year, my baby princess", popping in one letter at a time
  function greet() {
    const box = $('greet');
    box.textContent = '';
    box.hidden = false;
    let n = 0;
    ['Happy New Year,', 'my baby princess \u2665'].forEach((line) => {
      const row = document.createElement('span');
      row.className = 'row';
      row.setAttribute('aria-hidden', 'true');
      line.split(' ').forEach((word, w) => {
        if (w) row.appendChild(document.createTextNode(' '));
        const together = document.createElement('span');
        together.className = 'word';
        Array.from(word).forEach((ch) => {
          const letter = document.createElement('b');
          if (ch === '\u2665') {
            letter.className = 'love';
            letter.innerHTML = '<svg viewBox="0 0 40 38"><path d="M20 36C2 24 1 13 4 7.500 8 .5 17 2 20 9c3-7 12-8.500 16-1.500 3 5.500 2 16.500-16 28.500z" fill="#ff6fa5"/><path d="M8 13c.5-4 3-6 6-5.500" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>';
          } else letter.textContent = ch;
          letter.style.setProperty('--i', n++);
          together.appendChild(letter);
        });
        row.appendChild(together);
      });
      box.appendChild(row);
    });
    box.setAttribute('aria-label', 'Happy New Year, my baby princess');
    SFX.letters(n, 0.085);
  }
  function onOpen() {
    if (stage !== 3 || opened) return;
    opened = true;
    greet();
    buttons();
  }

  function onCalendar() {
    if (stage !== 3 || calReady) return;
    calReady = true;
    SFX.tick();
    FX.quiet(true);          // a clear sky while the calendar has its moment
    // long enough to read December 31, then Teddy does the rest by himself
    const round = plays;
    setTimeout(() => { if (round === plays) tearPage(); }, still ? 0 : 1500);
  }
  // Teddy tears off December 31 and January 2027 is underneath
  function tearPage() {
    if (stage !== 3 || !calReady || torn) return;
    torn = true;
    SFX.paper();
    three.tear();
    const [x, y] = three.calSpot();
    FX.tear(x, y);
    buttons();
  }

  /* ---- the gold key and the little gallery ---- */
  const typed = GALLERY_LINK.trim();
  const galleryUrl = !typed ? '' : /^https?:\/\//i.test(typed) ? typed : 'https://' + typed;
  const galleryOn = !!galleryUrl || window.GALLERY_PREVIEW === true;
  let keyGot = false;       // true once the letter has been read and Teddy has the key
  let galTimers = [], galAt = 0;
  const gal = document.createElement('div'), flatKey = document.createElement('button');
  (function () {
    const css = document.createElement('style');
    css.textContent = `
      .gal{background:rgba(34,8,47,.82)}
      .gwrap{position:relative;margin:auto;width:min(86vw,350px,calc((100vh - 132px) * .74));perspective:900px;container-type:inline-size}
      .gwall{position:relative;border-radius:999px 999px 20px 20px/46cqw 46cqw 20px 20px;padding:15cqw 6cqw 7cqw;text-align:center;overflow:hidden;background:radial-gradient(circle at 50% 30%,#fff6f9 0,#ffd9e8 62%,#ffc3da 100%);box-shadow:0 0 0 5px #e8b866,0 0 0 9px #fff1d8,0 22px 44px rgba(10,0,20,.55),0 0 46px rgba(255,180,120,.35)}
      .gwall h2{margin:0;font:400 8.4cqw/1.1 'Cherry Bomb One',Nunito,sans-serif;color:#c2245f;text-shadow:0 2px 0 #fff}
      .frames{display:grid;grid-template-columns:repeat(6,1fr);gap:5cqw 3cqw;margin:5cqw 1cqw 6cqw}
      .frame{position:relative;margin:0;padding:2.4cqw;border-radius:2.6cqw;background:linear-gradient(135deg,#ffe9b0,#d9a045 45%,#fff0c4 60%,#c68a35);box-shadow:0 5px 10px rgba(120,20,70,.3);rotate:var(--r)}
      .frame{grid-column:span 2}
      .frame:nth-child(-n+2){grid-column:span 3}  /* two on top, three below */
      .frame img{display:block;width:100%;aspect-ratio:1;object-fit:cover;border-radius:1.4cqw;background:#fff}
      .frame::before{content:'';position:absolute;left:50%;top:-3.4cqw;width:2.6cqw;height:2.6cqw;margin-left:-1.3cqw;border-radius:50%;background:#e8437c;box-shadow:0 1px 2px rgba(90,0,45,.4)}
      .gwall .candy{display:inline-flex;justify-content:center;text-decoration:none;padding:9px 22px;font-size:clamp(16px,6.2cqw,22px);white-space:nowrap;min-height:50px;box-sizing:border-box}
      .gal.open .frame{animation:hang .6s cubic-bezier(.3,1.7,.5,1) backwards;animation-delay:calc(3.5s + var(--n) * .3s)}
      @keyframes hang{from{opacity:0;transform:scale(.15) rotate(-24deg)}}
      .gfx{position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:4}
      .gfx img{position:absolute;left:0;top:0;will-change:transform,opacity;opacity:0}
      .posy{position:absolute;pointer-events:none;z-index:3;width:calc(var(--s) * 1cqw);filter:drop-shadow(0 2px 3px rgba(90,0,45,.3))}
      .gal.open .posy{animation:settle .55s cubic-bezier(.3,1.7,.5,1) backwards;animation-delay:calc(2.95s + var(--d) * .07s)}
      @keyframes settle{from{opacity:0;transform:scale(.2) rotate(-60deg)}}
      .gal.now .posy{animation:none}
      .gmsg{min-height:1.2em;margin:3cqw 0 0;font:700 6.4cqw/1.1 Caveat,cursive;color:#8a1c4c}
      .door{position:absolute;top:0;bottom:0;width:50%;box-sizing:border-box;background:linear-gradient(180deg,#ff8fb8,#e8437c);border:3px solid #e8b866;box-shadow:inset 0 0 0 5px rgba(255,214,230,.65);transition:transform .9s cubic-bezier(.5,0,.2,1) 2.15s,opacity .4s ease 2.8s,visibility 0s linear 3.2s;backface-visibility:hidden}
      .door::after{content:'';position:absolute;left:14%;right:14%;top:36%;bottom:12%;border:3px solid rgba(255,230,240,.7);border-radius:999px 999px 10px 10px/40% 40% 10px 10px}
      .door.l{left:0;transform-origin:0 50%;border-radius:100% 0 0 20px/46cqw 0 0 20px}
      .door.r{right:0;transform-origin:100% 50%;border-radius:0 100% 20px 0/0 46cqw 20px 0}
      .gal.open .door.l{transform:rotateY(-112deg);opacity:0;visibility:hidden}
      .gal.open .door.r{transform:rotateY(112deg);opacity:0;visibility:hidden}
      .gal.now .door{transition:none}
      .gfall{position:fixed;left:0;top:0;width:100%;height:100%;overflow:hidden;pointer-events:none;z-index:4;animation:gfade 1.2s ease both}
      .gfall span{position:absolute;top:-40px;animation:pfall linear infinite;will-change:transform,opacity}
      .gfall img{display:block;height:auto;opacity:.92;animation:psway 4.5s ease-in-out infinite alternate;will-change:transform}
      @keyframes gfade{from{opacity:0}}
      @keyframes pfall{0%{transform:translate3d(0,0,0);opacity:1}83%{opacity:1}100%{transform:translate3d(0,calc(100vh + 60px),0);opacity:0}}
      @keyframes psway{from{transform:translateX(-14px) rotate(-35deg) rotateY(0deg)}to{transform:translateX(14px) rotate(75deg) rotateY(35deg)}}
      .gunlock{position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:3}
      .gal.now .gunlock{display:none}
      .gal.now .frame{animation:none}
      @media (orientation:landscape) and (max-height:520px){
        .lay.gal{padding:12px 180px 12px 24px}
        .gwrap{width:min(46vw,calc((100vh - 54px) * .8))}
        .gwall{padding:11cqw 6cqw 5cqw}
        .frames{margin:4cqw 7cqw 4cqw;gap:4cqw 3cqw}
        .gwall .candy{min-height:42px}
      }
    `;
    document.head.append(css);
    gal.className = 'lay gal'; gal.id = 'gal'; gal.hidden = true;
    gal.innerHTML = `<div class="gwrap" role="dialog" aria-label="Our little garden"><div class="gwall"><h2>Our little garden</h2><div class="frames"></div><a class="candy" id="galGo" target="_blank" rel="noopener noreferrer">See all our photos</a><p class="gmsg" id="galMsg" aria-live="polite"></p></div><i class="door l"></i><i class="door r"></i></div>`;
    window.PHOTOS.slice(0, 5).forEach((p, n) => {
      const f = document.createElement('figure'), i = new Image();
      f.className = 'frame'; f.style.setProperty('--n', n); f.style.setProperty('--r', [-3, 2.5, 2, -2.5, 3][n] + 'deg');
      i.src = p.src; i.alt = p.note; i.draggable = false; f.append(i); gal.querySelector('.frames').append(f);
    });
    document.body.append(gal);
    const go = gal.querySelector('#galGo');
    if (galleryUrl) go.href = galleryUrl;
    else { go.setAttribute('role', 'button'); go.tabIndex = 0; go.onclick = () => { SFX.tick(); $('galMsg').textContent = 'Your link goes here'; }; }
    // the tap that used the key must not also press something in here
    gal.addEventListener('click', (e) => { if (performance.now() - galAt < 400) { e.preventDefault(); e.stopPropagation(); } }, true);
    // no need to wait: a tap skips to the open garden (the photo button still works as usual)
    gal.addEventListener('click', (e) => { if (!e.target.closest('#galGo')) skipShow(); });
    flatKey.type = 'button'; flatKey.className = 'tag'; flatKey.textContent = 'Our garden'; flatKey.hidden = true;
    flatKey.onclick = () => openGallery();
    document.querySelector('.bar').prepend(flatKey);
  })();
  // Teddy gets the key once the letter is closed
  function giveKey() {
    if (!galleryOn || keyGot || stage !== 3) return;
    keyGot = true; SFX.toy('tree'); buttons();
  }
  /* ---- flowers pour out of the doors ---- */
  // the flowers and petals from Our little garden, kept in here so only this one file is needed
  const GARDEN = {
    rose1: 'data:image/webp;base64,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',
    rose2: 'data:image/webp;base64,UklGRtAfAABXRUJQVlA4WAoAAAAQAAAAxwAAwAAAQUxQSAsOAAABsMf/nyKn2cxeDHcNxd2lknqLtX3qxd3dqbc41HF3f0qgwd3dK7i7JGgIntzOb76v19rt3d7N3xHhCpKsqJkHj8eh9XIBGiP5ZuEuhRPqv18rO1O8cBb70U8Tp8ya0iyv6kN0nd/GT5w+c8HUxqoPlVr/MGra3Hl/rhhbL07pZPmgxdejZy1cmLh68Y/VuMrr8zfq8M3Y2YmLl6xdPqZxFqZwo0ib/j9MWbRy5Yr1m6a1y65ySnUdPHz+2nWrV2/aubBTToXjq95nzKSkbds2rN9+YE3//AqH1/pyxpLN+w/u2HHw6MZe8SrPVPxq4ab/Tpz579/jFza2K6Z0fvhr/5Vb925cvnJ7fbMX3MMNUd0s4vVftpxOeaKnP3nydE2jUlFuAtc0zeKMpqmpgFuJ/WjG0Rv3/FIC+vqunyZEu7Cs7uXMbClQQxXnmk8z2mm2Z8HyFo35NPHmw8dCGiF91aCvOiQYOzY9crJ85ZsMnrP57z1Lh7zGLFURbwV63FoMt77Any5OTfeTybPlw/v3aFs7OoCr8V1X3YRNHk6vW6NcZsYtLvFItvLXbD5s5rzfB/z4/feDB3WrXatMoTitcOPlj/1Cmtz9c/Sgbzp8VoRnylMuf5SmGa4W+uEUAEnCIkD6/ZQdHzBuKYhMw3wqeqw49QAOIh+e2zGlx9u16vbbli7IwqUpv4/6o2/DhISP242cVM/se744ApDhlU3IMID7r7IoFl8/l2lEYMzc74zlWROGkJEjCUCk7E6cs+y4H0aJwdnRA38ZP6Dz+5916jVy/9IubXuvTIftqXUwiDLwM2dF99OhvkXC3eCWDppz51hhLWA+bdJJyFIlnqQ9EtLGqAG/z5s16dsuvfpOSCZBAISEFScRciHLsggEnBloGD4e/t0Id4rvnDMsKWXgZ8O6W2nj0tQ/pizduGfphLHzj1rfviRdgcPdZkpBZBinu2c1x4Bw/QCygtXr1C4c6+jK2ynQpXQkkNhJXr/0r1V7rpw9euExzOjaU2Q8hcUXIYDtbQuH5QjAOcvWYvGZ1PSMs9vmlWXcGsuehzCfnwAiLdvbPbD4cO/I4QP/nn9MwuJQUJ6CbC6ZDc6OKGE83vAr/Ww37NLP8vpwLW4FjGYhUQ9Pn772xC+tb/DgPHXsc4RhnG9tFIbZPnON8oN0QZKEn+Yxn7F7H/vKiCHi+c27ur0kRJ5aDQF9TLZwCpyx13dB2rsRwuUSFn8+SZMUsmdDN/vREOLYc2JpPLN0zuERY75NhXDqFAhrEjJFZWl1CxTKZ8MjJAnsrm79RPEw2Ee22YBw6BUsDjzYtmJXOijI3iKQpzZfQu+pFLg67MOq+YyNNM9j1kUgCvQaCVufJsNd2R+j/+7JVX0LMO71fGeu0SzgY7NMK0mGO4HmfDj0mqcm5zHTIFw/G5GB08uFC9U8DJxrow1bAVi6Wuwo4FngGhtobqEIpMDyfF4FjXXSjagMpMC6wox7E+ukgaRCkAKrcnLuRSx+CkIqBanjVy8SzmcaUS2AZFoC00KfJjwhUg1G0TTGQ89v0KVyIJlSgYc44SxqqxTqQRKGMJ/GQ0u+c0aNeoTklZdCfCJaY+XugBSkIHHxm2qxloKQUfOJgrBuhztbBiTEhuxQyMdqC6kmLKc+8GDTV2UZ00JDEyNVlZAQAK4NyMO4Fgp6Gi3VpJwK9n9ibhQ8Q+wobHOkz6kY/EYaGwnhxVF+hHkqgKvf5GNBMx26ojIBD7X/6R0d7PibqDACGu8xX3AkGShRMjAkWOarSwUUfwOmBVc8XpEIbIhlPCj4ODVmSGZ8FGTqYwvUqARWRnMe3PcsdZMlqTH9MJiUc5Z/eCqkVJ+CkDszBZEa/nx+HCAoECHRIYhUY7FD0yEIKgSYk9V9qrHcCwAhlbhHnG0eHcz8uvAG2zUO6lN4+C4Lxi61C0JCiRAuF43yuY9VjpjNoEh1vwaLch3LHzdHXagREFYWZJrLGH/AnDwoU0nCtjKuAmc510BIlSIFjlZzEbjmmwQhVUiAcLxK4KCxjiRItUgdR8oHChovehFCKpGAYXsezgPUD4aQaiRw+IVx57KSl6SaIXmvBtMc059AUslIgVka5w5p0fMgL87mqcBTQ9LeYJoDnaWUqlRukvkat5dFJ0EoG8LdSsxO9gNSnbgKvR3OBPCZ0NWNwDzHaz+eQii6CSCwKYY5mO2ToXC1NxtzkiproG52ZHY+I5BzI4SqWa45qijWEaRqZgc4RaM1UTe/BjqXPFzVGUL3AHc/+CpNqlmR9NdzjEUWA8qeD10r7jRs5VgLIqgZgfXRTo16WC7XVjWDmWYvy7JN3fNTwpPX7Wisxm2QqhFYHsO4neYklS3k+B0SZz+DpKqVRAPNoSZ6JYSyIXRmPod7nBxROn+XZZpTS6VXHCzPbHycofJiKbC9mI0+kEoXgSHWGm0OCJCqPi8gpaA51rTMOZBUeEYShlnpQlKqG0CkX0+w/lB0KYSy9wF6evvkth6a9dvhqyBlq7SzW8e1fSXWmm9GUtmZlO3jGhRxODk+TtV5iKur+5UztuLcEnPth1CwAvD8bFLPeOZ0rPBWmnonQ4B4/vjmwZmN8zvfbKMfpGKLgWd3L57Ymzj4jVhbtOT5HJBKkZKeJR/ZuXbxmC6lzGZOxB9XK/AnH9v+14zJg5uXZYFuRdPEr85PozncPr54YN2CkUOHd60RFfCqnAUQyiw2rKu7kuZO+u3Hr75qZN5B0TmtdQukSiSdnP5d5y7ffN+/Z9cO5RkPdI3wDJBUptL/LOfzZanUtNknbxULfEFkzTtSnUg5yXKvtBx5s7q5rPMXCKlMCJMzaz7NclImcMj/r1QqW63H/9xN2iwDUio0k5HYsPaHfZowNzIapFAggSdpz4DB3IX5LaRKsU6vBbn6VcBL90BqhQwtMNEFUYsh1IqENBjg5nLhOs+IFMyPbq4WjlpiO/Wn0vN/hIEu0NhraZLUq0a6yXA2CkK9rI5i3EVS9BxIsRDOxzPuJpkNoVyevuUmq/GJEIptAkIvdxUzlKssAzB3EbUNKmaJL3DgLGqnilkZ62rD6SpmVZwLfKwZpHpZndWVeuGGJOWSZOIiTIZQLIQZ0e6odE+SWpH4jTPO3IRvIdQK/H0Yd/d7/UzroKsUQlpTxhlzlVS4Bl2pXKrLOHMZaidDVylrSzDO3IaXjqnzS1aSj/v6gvndfokDIKhRETaXYTyYUPw/kBIhJFtaBxPeS5ekQKT0j84eHJznv6SuNkREdhewqyzjwS7Edh5CUcp+hZdlm7T2jLMgKXwZpKrvVR9cv3YfsNbvKRMsPu3lp5AqOi9gkDKp1f8aLtItef/w2GDR2M/K+t07Dn4cw1jVw9CFwI1Xgs83eCBJTcC//CWmab6u6QBSv43hPEi7kVEGRdWkjC5ufoWXuXa3Hp9XDMF9M3tBSKkodaxjJsfrcIK/C3bcKggvkeHM85V1uO1GIj6fxkKQdPRy9AUQxkMvkn+rENplI3k7kGcK+rNnFMbq3y65GA8lrJtnCri+f+eJ9LA18XTZhzGhVaynN8WQyDg0a+KMPc8RpopweWhFHmI+9KrXy9j9+w8DJuxLD1ekf1Xt6FDfJ77aY5AX4NqcYd98O/5IuBYTrg8oxEKrOMt+TApPuDBv3IT/H3yMcG3iX/dFJsZCnfwI3RMenD556VH4jr84N6i0B+tB5NwP3atjEsOdMAV3538Y68UCVVXOg7wYt8iyj/AEz7f3K2fWh77o5XtEUMm8ThwfXy+LN0tBs28Uc1+6a/Ma5PBqQaFMa6ArA0Lq6rY5rGVetCl6BLoiIDzb0rOgN9G2JuMh6CqACBmbmhfydgG0+H3QZYRjWrgx9+1oj5d9Z8X3ADpFMBbr4YpGBZlZ662Ze9RzwxAyIiFBEni6tWO81fI6sHeWpsGyfiZFAkRGTljFqIN+ObG1aXkfra5XG34CgNnU8ri8OZsnJULhqdVJB0k9ktjv5cxOlveFhvu5Wi06nJJufQK8Ubh//PRDBO2pxJP9U38eOX/lpl2H9q+e3KtOsczMboWL4TPaZSqe0GD0mnXL93nExaRF6x5ABgfhaVLrojHRsXFZsufOlYmxsFywnDst7Bw3FcKL4lNJM6fso6AgiUfrOteIc3zVNM7DdClpzaeZQ8CbugcKGXsTZ05dnibJbYFlQLk+t8NLWRl3kLBfIZ4XTZEU6iZSpu9aNHdG0h3TCXPsCOCpNP0Qt3eN7PRm1gj7xwSjQCFWRBD/rV2z+d803S8ApzXNiazLmdOD02tG9mv9WWHGI+w/g5yECC3As+cpl87v+b1Bvbr1W0w8+sze28IU/fZ/S3/r1a7BJ28UiLzl7idADyUkU/u8+79O/ZuUsvmd5422I1bfIl3XM9KST2yePbRTvRqlir6QJ4pFHPzn0CLwg1PPp9lOavteGT7n90GDfuz90Su1qpbLZ5188shTv4cUgb05NJ9mikMXZVbFVSmZr3DpgpmjrCNJRP4RDM5XkANCBAuRaOHuNuiaEv4nBU+C3zIN1nUJSDI3dY9AYmaXL7HVGR7RQWMVzkLXdRgiLl+RtjX3XaLjWBmmKezf2lQ5DODe8ikjPixS9IuWDb7otwsB7hTsuAD0G8G/1hFu5uy8bGI1R0/ieqdCUKDZpil7EkxbZcE+09O45jOFsYStgO4E4e5/O5f0zGe31VXpM0oC9XtZB6bZj1ZBAguq5o5jzLWturfGm9usc1IiYEVm66Gfkv+Kjsbimq84neoH8GReXubj9hIlF7ICL37UZWj/tzUW0SUMAFZQOCCeEQAA0GQAnQEqyADBAD5tMpNHJCMhoShUu9CADYlBDgAx97/vZdS7Kfvf9d+Wvt1Yb/R8RUgHuC8ze0P0w+YZ+ofUT8xv7AfsN7uP+q/Sj3f+gB/Tv9R603/G9iH+7/8H2AP5H/SPVn/3/7lfA/+5H7qfA1+u//89gD0APQA6478QP1A8IElVoLH0T/k+wJ/Mv7V/z/ZR/xv2d87/5l/svYE/l39g9Mb2NehZ+vf/1PIbKsE8W4wEOseRoZGf7eMpQHm7ERXLckAnazYWqbwf+lcgQYuKSMMIRIYFAUfRzsLv+JUIRHeaNCi5VpFJz3YOjSsTUvUpf1ryNujEjh6TCcWLLPvM3GGO//TK0xLTwt15sA+88V7AMEKkxP6pqDK8zi/63Nmzf+P6Y4mC2fr0a9HgEFkippO1MwLGA1hOldbyr5GQzkfJ/T5C7jofyyvChr7AVZzK65E1gb4FfkAFtqbS6sl5fhzw5YKskHzIGwyNK5+fmNtq6SM3dSdhwKPG1QXtbr8/PftfYbamAacmLKTN36JIpd5kvFJ5q69jSxRngopI0cHulj9+x0iau+XJ9YUUnqbpTJCv1FbcVMJPHtxEEnYICuvPEHRQKl4CY8KhogTPN3c73kmHheaXLF526DtIlMMz39YekoLuxp4EmHv1E/jlchCpN759FoV0XAPd3uXSUVBtOmx//NPGkA9JnCJDjyyyH7IBVVBJz0QeLlJik6ofJ4fRGYhmva/2yoJGkuuuGRtLNHHMXhQdp4eLYEWM8oZjt4mAgTAmnLKkzQDeDUu7RAketadxOcikRFY47zIvzC07qj3lN6P9rtLXJID7dSS4JzP+5V+AJQRBSVvvqGRkXrrvg3+471Stz4gj8Yzd9/hux0ZjWMhiUdM/uy8F5Pe3gh5hK9ulegt35MG4liOrRZ4aczwZDagl7CBH9AuPwDhuDqvVE7gW+VrIHg9kwpGXJhDxbLu4OLxDQZlgcPjZCIm8Y+7O6zWnNOq8MSE5/XmIGydAlPtX8V3W6mInvOZZuYWRMtKBCg2vETlcdgZYJ/WmoLPm3U//jRcOBDc1iPuUibabcbmqMU1koAAA/tkfAMnuY0T2ZXAmByZnun7z0tXBv/N4DNSc6OGCPbvAbfy32hvz6QrxM1eKlLHY6tt+nnIF5yqjKKEtCd1VILdBBMP2LnfzMz8ns2tmRTlkVHr9bAxmMVSe5J+b/W6d3iNRg3vvpduRn7d2xX3f/g1y5ipGlrT3N8UaRfC8kT2WlTx9G7vPfKDfociSQncmrb0vEWi6xZdvB7Z6WX148m+QjYbSkyYaM1W+w5SbJ5Cg6i4RUU2ZWgi3gFwNzZ3Zf4CEfY+7YdyGLnq/8YFp3sbr8JViQqbGVnoitszbNp5bnVD0M/4eaLxHna/5UwEp4QIUa7iHKG28aWkKLFzwuZd2Y4zG+XDWS8D+XM5FcmtNSChcBiYwTADADaryudlfAFmz4sNrZG239a7UNRT3vcY5zGfC6AQ2Xh5JNOZoPxvRtOJWCEI86h0ZNYcrgo70z3yl0fdIAx9vvdZzn/gNe8F/2F6/FAPo1rw+6dH3/7BIWbfDHhqEOhj42y9HwkHSirr7ux8rWe0L2tRt+tSzxkXcYtYOtm/HG7lyB1sOxraMC41qj7rBr8g00mE7Tg6gU7hivdyxV03OfHIoS/nwpCtolNFKQnZWreYB9LfW0gAZ+APquhqF8qHaLiE4VwyplpF1yWN/XIe1wx9awlog+Q2UvRWE3v2E9G6WZFPJnXYzresscLntyu9/Vp+B7ntUxLbasfVSusNM9NHJdIrGjVN+nGtCaBG5yRtzzATtqpDyr81uFP+0XIomvNdLmxYE3umXsMyYNd1pVwxnghyHOvKQF9r2IvxOg1NKdpHdrcjNGCK7UbYR6scAFPjK82ShMjHrHEvllsxdz/Bw20fWyUbdCxx8vRbyEQ6bSoRx9JVpzz0ngvnWnmSMO2Rhy7LfcBrY3Y8AIprGDsPywlP6yV8lKWkGVMuozOSZuNB9NDO1/eR+puytHCqQUbHL4LXRTm2tb9MIMfKgr4oMiMWb4tGsPTtR2PNCw/O/7yTMexHDSjeBvjWXa+adUgz6RMwAOb0XxksIIDndW12VfQnPLSo/0Cp1Zud0zsngMgN5K8vqZlHAEVdwboy9llhgEpwDwFD1RkUsADnzsvrji/vJzFdXX8nv41+c+JQfabnh1uuiRzIwtQ+h1zvEJ3Xi6znQ3JHMJ/mPAqNM9gfybedk2pR9TR3SD1w/gugK88F9s72WReGPhaNATXojNIRPaoj7WWHdL5IbuCcqhR8v7ZZxfuso3nVPWYxT+iCX7DZzyqt4QeXDa8zi+pqDfaJXMplB5+1aOXllaPQUQsyjlH3vhkaHQJPA0oMeyODKtzwz5zeDJQjpOweDzfqvPvy1w7nXJllBZrxTjkV6NxMMk6GrobcwilmHrlZm4elj1NTpY3i0cc74zuzUYcxYY8PU57f4M+QpuzS03Ern4dfyPYs4BZNQLF4C1jpXPmKQUAY96/FIjuJGxpoXy+UuQsdGA9D5F9BV27GUXu1aEX6uUkTlX5UXexr0A4tPR0x80eJejvFF3tri3h/CtQwfswvKJeHdfOLEXDpYiwUqP4+yglsAuFncIn29hyqJmATOBkS0vZ+XwHv4+Ip+hPKrNQICcJUIz4dga7/A4BaHXlI9xUy78WShnkbq1ZlVR48dWSdnht4UpjMSX7Pa/tCvdJnv4Fx9Pt4NK3CYWBoN1AurXZfyehXzr231ylAPogSGHyac86OuO5YExd475Udu1tXiz1qyJxHWrzupbn9JD2cWKTh+R3kAZavNPnJJnBkYyY2MQcLo+PlRh2fXHwswT1z65rKM/kCgDsxAztl3RvGohqm+UAJFr0yCtxLTBZkTrxze2N+uKjSS9pjQpeuzKr30hYBsxy96to3Ua0EFehrGgNU0o8GBUwgKM+T50n10bhHoAJLqFkqBrRtcxGinI0OcKxMSIZuq9tIuodBnELgcCYckHV+P78SY4rYzHQ3xNhxt4W5YMyLomusGmt7ka1vSvj5PfbbPp5QDeODtPtfvO/IsBQuVdwLspLqnEhl0JaejbM9uZ31Vs37S7waKTTt9hDPoFagQE9aVoCLjlPC0nyUK9zRfucfUhNioP60k99sNqyJF9Mzxn2T39trcNF56w7T9mJMQSJnU3L8mk9tpJJ+W8TXT2BRl4aKXxFyjlqRGw2ulCiaFaqxVQRoJYsZ9GpgZWwTCFb8DhrDwbXdQ2aUV9aqHOGnBgdx1YER/WHlCxGlHl9YQuzxUNN91NBlNq0Hcosfs9MNC1FlUjG8Y9bYRSRscAg1dc3sA8uc8rV62KtIj0y6xQ1ggqNmklta8VccSzxxFhuTX0hrswM3vj3OiWkN3yA+NcrkCfhGn7PYm4SsKdsQp6cU1jQTgCW7SH01QS+Fz2NXwDG4WaGbqFizeTm6l+6Z53M5e6YX74n1742dq/lxgf1fUyO1vHLeDRHzAeUZfS07XkMgd9f/flpPJ/X9bX7ofNh4QU1oYFK2z7JqlLBVk1x5MFBuaQ6hOc3N4eyFzLf7If/ItvvnL/+A2aQX3Nl2JvdSBPdkuuNDrCmvTym2kpRsnGtMjjAfprL5sHwxvHxFR/wepaq7ueETK0Scfk6qzEnbjXy4aTXW/nuJ5C06kVi6CHTmCkM1/c5OXiyDqAfEm7CahK5TeeG0klw2O8BBlQqYvJasgvgJQBld0c0RhOqjDoj+SOCX0PwIJ2XlUsADr0keziWcyoveor5l+3GF0pnDerGwx0zS1PXjWDpfJsm6zw6PdzEnmmrRyAwwsBOe30Qn/etqv/twLWodAZv/mwn6qv2UvG/fY8gSxSACy2DtnQgt1ghtdnzm+Rc4bEtPdH5dAprwKIarwY32SfAXQwKpyI2Q2heGbneGzi5aizfi+JOh+n+qiv7U0K3R9AmL8WNrx8wDuQObAqCj9uP6bVNYgy9GotbPtO46Hs7hc5dGY3Oe74jtg2rJTtFKBZgdB05KPgOKxKAyaRAJ/DUsVvFvwf4pkQKzYhIq1u5OokZBc9voDaqgnNOwwbQ6pm+QjwjMjAfujwaTBnSKj6K3SE/6CWPMilS0OcJWf05Qk/b1xzqmEN74GCgPjr90g5IEkSiSLPoJ3YNcyyErHq1x9ondyW9ObDHwXioUFn2E1+YzhGqjaUbLzBAGouUC5jrWH3nh946SfLetSUW6Um6MY/uAhvFslvFsSxhZEFHBIQ6oATVUDgnLTMYLtdnwc/D4aABqXzoP/yqUwEalfsnKCs8yyiiYtrdSIUVgj9s48CrL7hJ9S/iEm0B2uAwDGh1vX8JTUkoGH5A+Mbg55u7UJH6oRbqYTjBVfWheysPtWROaR3nkxX1Tdv6Xu5u33Z2z4Xs423d5Lcm0zXXS071ngkeXUTbFqCO1vNn3X3m2EGN1uTNpamu6mfIMr8V8+z/UamFLX9ycOyHB6/Jgrqr5GOjV4HZpG+s/wfkfssuMyjH38ztHb3srmgrH0be/i7GnK2WCmHb2+vVyYfrbdiPts7XTJlt6+VmG1fbTTclJr41fMLVGU2ZEQA+v+20Lvh861NH+XQXffQ24xTf8qAglrTnPsMHMquojHLnrr3Gq3Y5K+8ol4NyqmCZMjBvk5a3B8cjD3VPtZOB7SkSNm9WiWqBQFssPE5eaOj9m+epjcnWW+EawBWvdFVWB8Q+l6iaHqRelTc61HzOnaKCHtfzbTQhQaA/Y2oPbzcq9pif2P3AyTIwWtNCDdzYuSs7LkD3bcjJlXmOIhWm12LBvUV5EIYrxnIWYfXjQ0v5kAvVEuSB9Nj8BcjkeQ0IqrKyh/S3JI7tb30Xt1kgDbRcOlZ5tYWLChTF46Z/rfUgLS3AkXib3F8ewemCKZhiQ76HDHwrq0QTCwHOgBJd/W7gneVjagQZcwE6KS0i1DKBJudB7dFfgqWzqFAn+KuZlWmSgCeyYO1HDZ9mOdIj608x3Um5SmEnKyuM9lPdcNViEIAdOVp0jYnV1MdVwavVyiq0iOPPexCdWZCgBZSCfLiHsUjWJeOn8sKk2BhqMOzD/CJEFA298XcbzY7VFgsfHVEOFDqksG86EOiliISXRBq8SCvjEGbk8U1GXLg2VUTRIVDQ/5VRgEhu/vdfACSl7zJaDkDcSmNK72OF8NdDUsmvs7mVska1U5+D474f+l5rHg0u0m1H9RojKeOnitQsbnc4DywPTiSCnih1n6XUrJmtyZ/qWvUTYRim6qAsRCkdp5T+jXPWBP5ZYq/kPeqMEh/zhvE7eljixdL3lx80cLD+7WLjwIK538PF5wbz7SjFm7DYDtzkFvpH/ciKsSRG1hQdjfW9X0j5C6BfKtjaWWQ1ApQOmFT+/SrV0C4CZjrkSrDQ0rg+m1lfTqlp/hMoMCoqHaVZPwYXUSwUGyFaXad+/2iQEGsx698MNgYqOm0b9655XUaomxCqBKXl1+0kf2cUVEn1Vfj8vnnuTQUx2VSsJiSCyhkWGpF39Eaao2P037wcnxSNF83uumx/Av/xiMPvKHUEXciAst0FgvEjGVw0AvE5jPBNBiHL6b1R1VdJoFa32TJh7YqucG94oJoxXUlLXSI+PU0/7m9IAN69210/vW2Pf+hwq6UT0JtlBdQkvQuhOGFvG6iKPB4aXJSn4v3freiv0uis9m1d85OkL9dZfx+F/pNO0cN0iUPyblggIsmtUT/kVLE0Xm9SftCxx/ganrEaofAI0vq5fLWhtbvA1yqcHo3hw3jv9tEq/dMH+2cGjfS4ufv+zgOOR/LoF4XPOoqDnAuEFCnETN3OMcx1Zuc8VGXDg83FKjNAgSZacINVEiQ11ne4t/2sdUwb8aVrdG/8y2BXOUU7Iaq2Xcaf14AAAGEsX//s3tpbzhLvZxnx1ea+cvCSvA1nZ1hxEfmfr5/yjYe/KMAbmT4GRiMe5CyxBpvguX6BIqv73MLZ9xENf/5dUE9AAAAAAAAA==',
    rose3: 'data:image/webp;base64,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',
    mum: 'data:image/webp;base64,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',
    white: 'data:image/webp;base64,UklGRj41AABXRUJQVlA4WAoAAAAQAAAAswAAoAAAQUxQSO4RAAABsIbt/zop1ef7+80S1oI0SHcfxbXAbuw8dnd3d3edsLuVOBYNB7G7pRsBqe1ld/6/7/fzYmanZ15HxASgIAoAEQia9YOQsmDfneAgAOA8RMQhUZAoKNICQABBco+jKu/pf2xPnPFcBQQSc3NehBN07CZtP3jMAYAkQAAIinbMAW0ctoQAcDHsWMkanoaL+X0ZBGhVORlO2vx4q1zOz8q2ev7DkXBwOOQGOEGL4iTSbtr5OHTB9PF/jEIMSactXLywHAPrzofH1mc+xenwuIPnYYbehcPINTvAC+Z8C48bb4MrRjFcw3fwFUnb1QGt7rvPy5xHHlnQwu39VweU4VqSXziUL47ffls9nxv0mm3m99tBOtZ9LNifb7uYk2LinYgIOv2h0/v+rIsO/vLnr07ETqzpjC+ffvo34N6/t4HDNG3gD61xGONVSotXWnzpZn5Zjl34II5awXcBQJI5L4UvqQz8ilzX93n+1uIVclmblneE3d3UaZO+7vdo3abecDKNTfxzGzzJiGZGcvPCKOI9Le/kKW1WkD8P6t6vE5I6FHZJkJP3bt2lFa4xZeh3H9cPuVX1BofBfAwfrF/5xziyocKX4T422tJy/yODJapFDVRt/KaGY49lYNMvv69bvId4QLDXAz0gBcvBwaFPQ9Mva2b33fplRtztWjaOOo88DDv+aeseWEEuemCJLdgKaPMYN/y9rm3vGioTzELczEjWn/G+BWPi3XAiOLueL4krWIninqGR3NV9wzhfe4EcdRR5Ly5gIBm48aqJrH776Q9efI/LZtWWH8FgzSTVuP065g8GMw2R3t6mBdBnE8OvZRDAiRQch7EzzxHZk6aRhpOupyrrVpG79m5g06e/q2mkysbX5jBx2nP88SHd89+M0rDAGRc0UC2Ra/98viMOZdCmm7xzgoLrvMeTrO6OEd/TzKxufZ0Zo83GfWJLqKQ1G6lZFDbPXsCfX2Blk1k6xo0baM2Sv/V3Z1KVdiqA4z4YDVdQAEj5ZF7TSXr+xmDGJYtpZmo80H/BKArN0cyMtQvIhmojM2CkNR/pr23wCCML/KRvj9vjfAVOxElhcOJPeKijw1ms/XzXltOpZla3Ts3MqKMwhZGlyxDMSFPLhGkKyqrDD1tLNeWfT06ghtsQAwApCMAWC/hfyMGmHD9ihiWNGy3xrhNWUNNKrpY0vdRZF2hmxvq1jRZ4rADtegOA83nm/ENvDLq+9ivvhjWZNk5awySMB5oZSVqWs2M0TTCSynAQjp6yqPLtNuIBySPxHvuT86/9omEw/kM1Iy3Z36sTTIPmlaolV1NuPrViEUle4DBofziXN4C0nWNN/OVHvnkJE9SaaahOkoNZSp3xTz6OQmRzx2C3v3gl4L3kg2DgGbidkWmoN1ItddIKjdHUjPH3L7jwJ2r8uX8gPz1e4KTlpJnRVC1PcykpG5Y0kqrGdTcduQUk9xwOreOEa+pMLZ9zzsyoamZRE/kkXO7B4ejGGbiLUZFRMzM2vr7U6obC5R7K8ADPOzuwyCQqV9+zhvx4S5HcA4Y22Op4cVr3gypr+8LlmkeXvUdUk7QiZKZUrTkMghwXtPyaF79Qr1acTCNeDoecrzjjP6uOxuXUIhVxUsxLjjm5pGo0LnoZZzEUp8CVveCQw07gyzD5T2DU4n63MSpKGqLD4JHbDmg/b/Ott8+sWbvO8jxfNOI18MjpXq2w151fk/zli81kcYrzCXjksEPX9S9eRgYyTP2VQYtSxJeck1wStPn5p0d/+OWLedUkLf/zQiO+3kIEOR3DWav32ereb26+63dqUVLls2UQ5LaTPflzuTt38huripMaHwAcclxQ9jxfRefVpBXC3FOLroAIclowZHI5uq3ipXif8eIULkKZIKfFof2b5wM3s/K+36jFSLl5OOC85BLggft2QddlJK0w5pwp51/WC4B3OSIeDojF+j21FV61Ri1SZuT6908qB8Q7yQGg9YQpowHcMv3Yl6lWtEJEcu5tQwDAZUvQ4drRU1j3xtPjF7N2A614mWkUyJr3zx6KrHuM4ek4vYEkA2lFzcxCRLJmyl6Q7AAY/OwueI1NkZpq0TPTeJy0YXBZ8uj20mE9/whWWPOJrFn8bHtINkQEQMsHP7jiS4aSIHDTBUPaIfv7Xt5jl61uXbCQWgqoNh4OQCQbgh7/fauaq/kOXmSwEkCNVyHmBFn1OJFkROrND1iBzRdrugw56Nt+GyJTNWpJEPgZWm2RLdcSeIiRmVlgiTAelxwBlxXnjjxiwBNVVpjzRDn/6lkjJUvYviq+sZIlhBn5PZAVwcgRI+aSVlIE/X1MW2TTyxN/deq10kJJYRY1ftERkjEpw6Hvz5uzjlpimPF4+IwBXc7FHsupVmpEekrGHP5x/7hJF7bGwwylRuDxGfO4kPOw34SL7qeWHsdmTKTsxvq70GcxaSWHnZaxxBs4fcToV2tKD47NgnOdv6pqeP32ddTSInB2a5FMiaDnrU+RpBXm/FFb3A8OGRdpNb4qBLUSI/A0iHeSGWmPGHZeb2qlhvLKQVsD8JKew27zhqIlnmVUcphp3a83DBfApSbiPC7nnArgXIYSxEg2fPpPwKcEoAznkrWvXz1eSxINEclJO0CkGYeuM06B2+q+BiYtRcxMo8DaqyEumaD9B9GVAA5YYuGTsS9SSxIzi8gnAJck8TI+7YHBS23iIRNLF9PAt/pAkonDFZw1FJhMklaoC4FZ4Jr90Kw47Pk7nz19cc1zc7SksSb+Ud4M4LDlf0ku3+ukamopY4GXpwAPjHmvkmwKFrTkCFFoLrLJzYnzMQ8MOeGemXVGlhwkQxRUVSPj6c0lLUPiC3x3CbWkUE58chmbvxrJHXaeePdd7XDAqbGthv3I9xaWGIHHosORT365Lh7fOHMsJJmg+2vk2yfNWvrZT5XctIZWkPPqZA/Ada+o6Ak4pPowyZ+WkrR130QsLZRHIOY9knqk6FzbQy+eTz52zFqSVpjzKPCf8IA455wg7d5/8Itz5lG1xFCNdkvIqJSVoeKJSaQV7PyJ+B4EmY8BOHWlaemgqiGKovXD4dIT5xL2ags44DSG0oHJ74JHRkXQ8tsZR5aXjbpyGrV02LB+4/z7L55SIS4t57Z96UCUiXQfdd67X1eSVrBzTrn+jkdePKMlMvwg53aACIBnqVEoIZbfeOl97+3hnaQl2LLbjDh/PEpQ5tsso1oBzzmzzUv+fcsx3gnSc1PW/1al5LT2gDvhzr+pJQQZn9ECcJm4fg1Vo6WbvzmoM9B/g5USptQ/L2gBlxaADg8b+WqXCz/5Zs6by6hWSpgaObs/fHoe+HTTqprnBmGbV0m10sIsRFyyPVx6XgaNvInzx91y+bgospLDLM7FXeHSAWLAsNeuG93hAwaakTSaGY1shkYzY3IzmhmTmjGp0UgzGkkjzYyJRjOjkWbGBNJoNCY3M9JIM5JG0oyk0cyYaDSjMc4prZ2k5o7oisQ3Kv+/Sq2w0/I24uNwqe3ABTfu173jVdUkrVTREN8RLqV+cysDVy8lNWjJYhEfgk8J7bsM+DcZ4qpWwtj/ICkJADxVyUTTEIKWJPwXfEoQcYLtT5uwcv5GY2IpEnhsOs0Pv2Eta76eMH5pCRL4VWuRDDjvMGBj7U0Vew04bSO11Ig4DoKMete5dt3xvXfb45zKUmSSiKTnnPfyVPW4K7p3P/5LWqHOH43Hj4RHuk4A4HZeOfyZsf2fpJUMqmaqUURyMFw6AvQZNvJB08cfrF47v95KBpKmJFn16axd0xDxGPjW2spamjGpkUYzo5HN0GhmTG5GM2NSMyY1GmlGI2mkmTHRaGY00syYQBqNxuRmRhppRtJImpE0mhnNmjY2kvHVs67qB5Qh7R1XMTEKUTwKQa1w03I68PteI/bad1RHZHL04xX/4bp3rrr6CyYNQUsE5douSOqdSDovc86EKacDaHf5jDevGRcnGQoL88Yivuxi3gkyucOlN916+9FlMY9Ed/S/P1lPFpTGkDdqld3hkPFW/bYTQDzEA3Ajn28sILT1jXljgWfCZ8h5ABABIIA4H8M2fzIUjqaNSs2XiM9mDGi1BQD45AKg7wpqQQjBTNf8NH4pNU8CZ0IyJK3e+/n+w7qh+faHPb6AVhib1jawae67l95Uo5ozmlrEKRlD1zjJpi+eueyU086//vGPl5O0wsiwupprP3no6tOmM3eoadwGnyFxlz603yn/q2WKFgqE6cb6hrfOPOjQ02741HIlaqKmojwiY83ufOurS5oaA8k1lVYwKtfeu0uX7UYefO34iDkROGX/pQzNKTcPh8uY92WHPz35+6Ukm+a+fFTXM1gwGm4G0PmQD5toSbOlWr8zDmpKIXDR1pCMOfRW1qz+ecITF47aAsC+hSJwdmsfix3yG6m5EefjaIHnGG8m4utwyGLr43fsuLUg0bWQ06mF4hoAOJ5BLScC/2gr3nVdyHgy5RHw2UjuvHcCjzMYCoPynbPenHLjq0EtJ4JNHwSBw4jljKtpaOKKtpCseCciSOpxUqEwY1JLMTsRr0AMgMPgGaQZyUvhkKseJxYOC1EUhVxRW93POQAeZU9sMj51wQEQ5NDhtEKdHYv4NDwAOKD7mAOQ2w4jG02LkYb4pXAAIAJAvM8lkdbfsakYmRqvgkOi8x457rD/JrIYWbD6/nAJ+SgY8kiTaRGyiI/C5wscWn3HohTsK4Hki7ju06wgZ0+5bNv8cdjua2pxahwBlyfi3fORWoZVk0WhIJlyP/j8EI+TSMs0mSSQmnNxzYWIe+SDeOcFZ1erZqy+XtWiwEnTqTmlVvOd0rIe8c9ykVwTJMo9pFqGlVedSgZyYqzTOoZcCrznBoasBX4+Cg65Leh9QLuTR+85jqqWYbW/O+GOOk4/zjkcp4yr5krgvFbXMGKWAl+MQZDzLTsdtIHKoJbpiE8ghopjAYjDSZtIquaEauNB+CwjGqUS8aMW8MjLni+RjEKG1GqGi3MAvAAOw15e1UDmROA96Pd+o2WQ1Mg0qKrGWdsHHvkoAA56vpYMUdAMBM4BBM4LEh3QfvjeUzVkT7m4l2/RbQM1Ld75FKkkaWT8EnjkqRNg1MvzSVI1Awu2EYcUnQPwP2rWVBs/6AF0WJVesCNw+FSuXVAfhZVPV0CQv94BHW/4dP4mcmMjU7PA65AS4Fz54dc3Uc2MWTBWn9VSRGYypMWzHHDy2K2GjqroCAjy2jkA5X0PWxCPLE3SjoNPCXA4IK5qxqCZ27zyLgAeDzJKQ7mhJ8rQrHfId/FOgG8ZUlMuPPbwnSCpCfbfRDXj7NcbmKHAy9tBBB5jqWlE9g4cxEGcc4K8F+eBYeOolnrgl0jb4cBaqplxxVy1DEe8DzEAgvKlDKkFngSPgtrzsUpGUaRpLO/kfRriZjJuplz7G5kp5V/tIQAcjo8iTSXY350hBaTd6IcrmTykomwcCZeaQ7f1pmbG+vWRZVw5Fh4APJ5hlEqc18GhYDqcXbX678ULf57xwoRGaqTNWOBJ8OkMqGWCkZaqphHx0WTiyp9lpMk0zqkxJ4UDaDWsfYdty1sC2GM2SdVkEZ+GS2dgXTLTFPjHMqYzWyQBArzIpqCmISI/7QKHQuwEZQe8s5FMFviVh2QqReUlLzCkFPhLGSQBzm37FclAcs0trSAorE4SATgAvY9bQzWaKRe3Sat3FY2JRiPNaNbY5RKLzIyJRgv8vWUzEJTfPHcD49+c0xkQFGzxAvyXkZlZ4Pyt0hBsOZfBUo9sJo6mWqqpQYAteh1XEQOcoKCX+YNUEyJOhCB1hxcsSk0jHo32iyykEnEWBM2LQ6IXFHhBq58smJnyRPg0PA5lakH5lIvhNkYp2UvwKQDivBMUfo8rGJkFzt0KkoZIy6mMmtEQp90O8dKvWkMKgSelUSxF2vzGYJE9D4d0HbrNZ5QkIrnwMIjA4TrGtZk4f2wtUoTgMKYuhMBj4dOCww7rGA8hUjbNubMzPABxsdcZaRIlj4FDUfa4hIFzWoqkB4+9ljPx/3sB8EgUafE4GTSEOFccCkGRdngw2rAzPDLpsN3933z21H4CeEFyAa6sYmLd7vAo4nvvAkFmHRBzADxSFYeRp//z7ncfGgOPQgxWUDggKiMAAPByAJ0BKrQAoQA+aSiPRaQioRrrHZxABoSzIjwoABh0bItn66eGaNfkXvI7/dKPyejb+y+oB46nrg8xH7Vftv7v3pN/t/qGf1X/b9aB+6HsL/sR6ePsi/27/r/ud8BX8n/xH/76wD/zcQz/NvP938fn/BH8e+cf039+/dD1oMcfXR/ueiP84/An77/D+jff38c9QX8q/n3/B9Hr5PuUde/0P/O9RT25+2/93/J+N3/rekv2M9gD+d/0n/t+qf+t8O377/tPpu+wL+g/3v/xf5f8h/pT/tP/j/qPPp+ff5v/3/6f4Bf5p/Yv+1/ivbK9nf7z+yR+vf/Mc7AkL7HSTXz146r8kIK1Q0LmTZdL2UQD8ficDagtJzv5fzr85q0aM9vz8IxbNYIhWXZQG+A1LybHEM6gobmSLDrFPhViGrIw0Y6CjS/zM3L4WDR9+LfXNWUDumErxZxTmCkfSXKGtPTg2bu5aFwqztetZuH9dKxq6O3lTfPO/F/fIK9KDo1H7j4eTjBbcRsI9ccIFWhygrPEl4ww6dprV2uPYipEGZasTO00gGhiy4Jnv2DciXfGipgdqrS+1qYh6GkCGmY5dtPi4NW7/iK9RZn7y6Wl2CdRREm7j1NP8padlCYywkJ2zM8GGq4pzwidyjrDwUCBXCLR3/6IZV7ykUZ2MKEL+CwWnJfQ7r6cO27SnYpsk0K6uCFn1Kw1F38ny/bGd3vm92H/6E1He5WUctlQCWfjLnvItpePY+Rv1SOi7/Fv9Z7SvWdsmzcGv0ZcMjUmGnAJhjcpRERFsxT/2jaZ22p/Dk0DHBlOCxoDkwXMiZ6AIZQHdl8IWKxVYkC/ph/4P9IdBXDvpOHKocI7GXpFLf2BdWx/aFV5y9fmXPp8o10hn7u9tevuO6L73mlVlrOBNXlGg/vW91LnTlXp/xDUbdyRdfG3mFjJeGHCbK7A0qalEYQPnHJNkgDA+NPrukVLFPw2pK6MzXXHrSdwPa5Dqw0M3JsmL9AbIt0x16NK4sYMln/jOw6vN3lpvuUe8e4dUxZrlA1rB2cPTYF+bhmA9k9pQ137MAF2glMxULlGp2cKUiKJnX70xa89uTYTG75VzLH6lSxUl2EComyCVployarT+qPnE0EH9GMgILEIfDwqJ+L+VAVpbXfy8jOAgmv8y7oGKrMLJs9sbWTo1f+zKrb4o3drqXHNoDYvcQvZiDYccuKzRHa4PDogh26JNbyfr/7mlAAA/uxBwNHWwVhXdlGEALGzKLOG3CoQBaDMcQDQ0T1UZlzZYqb1fqB31OM/TiCjmM8asjnBne9md7/2L2RuHleLWTMf9CsWyx/F+gjSIWrAyC4dXvG4wLqmiD67W665jm5EODDNXyzO6R/KE8dGqyDS7T0aqAvSITKQ2/0aKXu9pMGEfBg6lDj2cH8LxrEnfrQ+gwikmBV9AKb50d9sKORC1zr0wZktXhjKrXMsCjHBYNpObKgy6i89Rgt8CA8nsDTy2u8ArFqvcEGr1zB1nR2xjB/vadd92y5CQp3JrnVLRiI4OkP0WwXuSdyao1fP+vYG0yRQ2pcNiUV4TYq1kXVupW4Sb/l0Gg9uFI+kBDncxZCEel+wodG9qza5g2fSvpAcmtQmK4UPBxdCuKRGf0CFY2VvNaA4CrxKjWdvIT+A4TDOLoxMdtBMpFso+0eHHQS+eGF9ldWK5aVZYxdjiCswNa3L7n1oCjJDeJYZATMXmOvucCckD3mYunyeL6+nhnLfOmrlCohsrDpXwuql41kexmLB9QL2pL/EdtZcwaSjuAcr09X/zUMxKDRkUsMceYXmFDRlOE02DaanxBZG/D2zYQcnS7JZfZsZcNTGwj0ERdR/7tXk+kKVxKbYogVWahNCMy57XyHUphjCXgn+L4OUhSBVMRHprHzdLa2HtloVilvTDEdSReF9S92MOgMQKqHsc8f2FIDlL6upIh0MlnJP8ID1xnXQLyhkj1mfHMLozPXO2ldvNdMytrPkrTsdUlLq9oyKf99h0GbfwxOOE+wCjyqV2lYZxZEneKn1dkoMugQ1qwY3WBp7MwFwnbkgRCfCfEHT+fJwvsBInhc9Qy139Zg1zEl7LTgjHRndoa5kaIAe75ZvF99DvzjXfRnPgEVYU+76rS1kUxxWzCWBcVwfN6vjZELe51CJlyCRHahBR6IAEJ9tiwDLvDevnBh0ZA0mN6M+5kvUPMRLHm4rvyhrVczhZZO1Ur4cnG0LQyGNeSSN2ka93fGUd2+4HKWikOAv/+3lG1I1qmAARZnNnhjq/18QuXnDG8wNXSDIU0JZtmbKdacQsw48Tx5DqTUjLaKPDXsVtiB9JIK107DaB+x77tjTtV0crLCI/7diEa0ZFBaD19kmZInJrkCR4ldwj36KF2H8dUB+RZVUOlrKkuHA4sQRT7Is4/MH/+pl88qF9lW1JZM1L4nLj31hlYkUfGzRnZqBBj64OO8kz0K5rn+tAguT7JG4RJASS8CslPkFfZhPAW+WpPojE+JrXdGWIJI3hi2poxxD9zX/M/61W2H0HXZxQfGe/5qj0zWsMRXutouWeWJqBAm7Ma1jqbuz9+GojOwI7gsh0bV1HNhSFIat3XXDa2IGwZmltU/WDHn/Gi4hiRGEEEMbqfoLrHF0dBKnVf3n2B+J2g1z4hMDAa8aFuqkJkJH/evofLmbnMy78Tqwq/RRVoAMT5vf9U2HHM+9kU+E22ScKOSH1WV1w77p43phH1cSiq2rlQPUIr2gkHhvMbN50WE7fIRQqfyWmu2dbmPTjJZlliZt9CH3YzmhmTTmEpwGG2wO5jVZPgRIpUy1veY1TVtRIX4TcATIESeTBu9vq+R+ep9iLqcnvecf9ogp3fYNlDANKoF/llOZ5G+qCZYPGbm4HNB3Ms8Ds6Q+BT1xQaKtmaJmdaKLn+sYO0Ohuq7Xz87iKk8jc0uyuP7CDca8wgvPygBD4s1kZya/lZMzzAanXD/WDIGKFr9iEKkgaKsPKf/J71vpyQNopgvzjANyZWs+KQnwaVW/MH8rc9a4q77EitiVNB9UAfj9a66ogtaQCG/1BG9o+6tilkPz3ETE9+sakzEl5jpPx6lOBTIK3bCRxqKbmSMthTXhFsKpmKEdHOCXzuAda+UFDbKxlGQmjxWHNThNQ0yQkrn/t1GrFNJYJr8QH0K1E0fg6qH1ElkofzISmxiomr/yaK95eQ3f2ih+rD2fSRzDwL1G84aYHdKwY6WOVqLfiQksqJkxoS8n0vEz9XPd96b9pTtksgC5bdORrghN6uB9VSNunrdSBaSXvLV9kTpa4FRic5oBTgjb3PeuHC2vX8uZkHi01Y/gAqHXvwZWBuqjpuhJtgRDs1LJmMJOMA3u0vDWQmZcqp2kLIWj9L4FWlvY9b36F6Fus4GwWfcoF44+rlSeRcUwiR24KKSj6tVtDmJLIn3QZ2T8jF0zlaiZ4tAjLJbSJfWrkoJVot88VQf1jKdHwIcAFYUpTWkdqLv9vr+sfAUfzrcShe150I7H4weuF6yQEMyiL8Qf8G2MttRY+pdNrnyDtjjS50mEnSXHaDhNexRv7emnTgarSWMBBKH9SEv8ncldHgstAAVjdssuNfX5b6rXiNsyinxa5gS6mvXH4vuMvp1VpNHm9ePIKlIMJ6pnCoEVmrTPm+c7xBoE+kvCsYd4ZX0B3xsesFTGhcr/3oM8Qb2xhCvmPK+LsfwzNMp/YaH3JQY68IWB29m7+/zaF7fqdOdUnNe6fMVaAmP7ThROwaDffuVgfP3LIBl5w9PYguxQoRwu3T+xJVqQz4BBAbukui+ETNFzz9wlivf/S7Z8thgwJz5OPXMR/kILxRcAc7znKoFLUztkvI56rdbwi/xmNtyWJaW+r0PT3HpED/Cs6czfkdW362Vq7ykw2IRJNMsv1ddmp83CLUokza2W+aw2BNCPfZ9MMP0klTAgczFq8kjoBhnd0KEUh4fz9BfkiaYhalnbjTvaxDgD+ZL1OKMP24iUVlk2idPmw2hzxVHGlRHPtCRTZOWtsadKCiozKYsQfxN7+dThhWJY1ObxHEDf1RsgkWIkNaLHfDslvGAziyprZ/VxNNeJCICCWv9tewW693RiYYWId7kHZMWnopLs/gN4ul8YlZ1qn35RHrguygd4Nx4TOZAJ6a2JXix1VMYXtsR0+mH73T/zlPof3qnm9rL2//caGM4tF6FkN5XqfpX4ef+gmCmEW41JfXgofeTUdqFrxpZR3iZ3Hhv92xtpgUU4Vgct2FFaDD1vTxKrZUkwOXFKBKBBh6vxhzJi3imfidWRmFYL8W8ZnuOhMlsmyMXRXQiCbMUTirVlFyWOncpF7s3tKlyIy8W615Qf0wlYsA1aXhAIKBHo9a+aGXv3pE6RGIQw3vwLLn1RHwIPVnea6jk3tspLdyKibcTJ4tWdcbBZMe9/7zr5DTGs/UsqjKUoY7LwvMRycTINcRsQ1MZuUObUuZokWvL6VGtg3FspK8HjDlBWw3UjQZvwalaXGOrLBCEzLlmZvGj589H9lHgnM0gKI/4NOXY6rhs/y9tqteXhnORAUn3m20LvhtnuiCw4zCMJd4LZjyiuOVaeVOTu9M0juZ0OwJTuhPuIKZx3smV8d767uK+HHIRLJYM4IuD3mrIqkfY2Utlp7ZezwJJD1RrGi+P5iyCVv4lTro9qVR+zBFECm7ARD9+gOlur/w3s0uC8hUkCPZP6rEEv47Gna8J8zbSPLXK+mFl0ge+Axl5zvQ2SIYpPGZHeX0tAgeRp61WHRG4AjpfyTu0GIYra6fKPLkaCtB+jzrumlj/PClPw5SSL9OuktubyLJvMONC6CbgOv4d0dTVSTLnkrL4R6rBSJ4+25b37KU7oVIdOiYFgrL0oCWqTzAd8xa4Ko6/GXr1xv1cRx3hN6NjfS+kXiiFOSWO0jhcg5Q4PjW2qNweLVqu+v9227I5NlqoLLEnOfRjDd+tEK7zVuwkMJO7iYuhZpqLsMF6GTDdwVFs9X0M6JF2c9C+V3xya1IHVA62C5i/ko73Tw6gm9cNPZzRBXU6rbdhSCuTQpvWS6hSmWAzcCRqMGcXrNQi9vkJbnv3vvb/7gLjNR4rHZC76g58yiHelRin3NMTSVNynzRsf2zAqmuLqLI1zm+YTqtvzpx4retAm8qTcgmNbQpMw2ggbGy5oa66LIXPP8oYVx1VueVYP3dSSc0MHR3452DrRuzjZ+FhQcPhMNAkfSsKmasBxMnEGce6b3yaqpUq9BhC4imput25UTX8lA2smLHY1GExTnFN2cE9ks8ZJuxJ4OYYtRXGupJLzyAQJYVjba7nLzSpvFUuM0M0Bcs9/IVb6xpY6umiXTyiF9muE5JYw89XxEM17fj0+L5XJfEdNgCiyKO6jcm3Wwj11OosTNq0EiPwY0bGjU5BUz6MxQ/Pb7SazjP2dMqtkxVluGkACzN24H00SZEuEhSotvbnEWQ1+lQ6VF+Bjm+JieDpdnVhInxPU69wHEIVu7ZHOKm+tmqRLLtXuhjMZwuPwllMX0/P9QbblVgJfhEI8amgcK/WuSn+XBh4WVh0Qx5OTXXoiLb5zWrdr17W7me9wu9eJpuKc7hF7MN6B5a3ansBzSs29zf6vT9nksJekz8AVpUZ+3RuZxzRSbEn5wU61k/UIlewLjjYZWm4ATCQcw3/QoGYJYUoM3JyCJ3yw7sqmgPARTmlE4ZnM+4q2V04ubY/MEAqUH2mALgw6yH9QdQ26HmXIwxVeBXeVX/FdyQ3g+hMdh2mWt7Uoxyv0bV7XUNUBxT1e91HLBcnHQMbCpMchtptgYmZcr6X2EoZZpU9JrbuBsT0T3VHGNoJjE6srXfZUivQ/+90beRI79mbovxgTu+uCva0dwrDMfRmsQkyQ5x5sdOl1xKq1fpcothe5D7tnFXaAx/znYdWc6ZAepV0rbtIKge2AS/pojWYqaLVP6ccSY+nnmVbXXjRSNvc1j9XJUBf3Mq8DI+f9FJf8cyKImzmIwWjeVAcF3NoJIfmAg9tIH2OAOrlM6/LtTMOc8FqTVkUzdZrwIsLmdHFTYS86o/inVcaaxFF6woso4MbDDNb8ixHRGLTjdmbU9V+C56tFFNG4q64LrEE4Sntb4hy4lK3stwDo9hp5+3ux9NODsINle+ZIpKyQ407fxV7B4dmeWBSyYuluG6+isAFPzCJxzV+6e0TW/7cxdIanRRFpZ6yF4Lp9VoRfrx5xCp+Ibr1q+cTGlT7yWZ20usUAEAB8OUfyaswH3mHqJXP3pqNflw8jSFo+w7B/JKxGS/0caXmUkAlZVT3L26GJNi8JthWELsivQpP+dPzUnTiMDR/aE+7QSYZb5u/pdgm+HVbryelmjmPTVd0V6uJW+vVg7AxRC8Q8lr/qdaFy8hbI7GPIxJe3vwdU5JlZglzccxmEDFsPgXIklA6iZ9snOvtGLkfeR5ojmY3RpG7r36auqriDOIxd5y1ho4EsA0raVzTPJbrffxLdTfiyY3AjSzVTGZfJgwfQozzQitd0x1RrssUOplmfff6hijIPj/Wa0qeiFg4RXAuwPoRGvz9Ea1+Fk2CI942iELeJgY8nQDAHm52Ue8fyJyVnf8VvJcRFCCrLqyYExNniAJ79QWwjUeTjQzE2e9gOKnk+dkoX00xfiUe/PeiuPj2b2QxqI9e/73x7TEvBCsSuhJb0doqmN6tjlo944TjgFxne48k9wizwr/QtEcKCHwt+gYPAaSrmqO609/tYRySogZpgz14yOGM6BKIgWlZzWDJ9BCjyuZAeuC4srrg/SSbf7vGY9vY1SVzWyvf0+6ZDiUhhbz+vWemN5Wh7VPGfzV4RKpR7K+dr4uGitY+ZZsHkYbapFa1p2ool235fIRiaILLyn4sSb8rNPyWwbQbUVjFBHRJ2Hhee5QYqSt9hJLmaVhDHCGnJZS9QkH3/q9boTL4DmIdvEgx08AKMPeNS63WY402HDtpAzPHeltgaEY5W9w5PWDD3TdhIxpGF+pfcbG8VXaDW+A0SQv7SREkl6mHE88sTLf4xUDeEcF8eSzGH1YkyWCo7XDA9/WVSNlwqU+tK1RqsMWg30d12DMuS2/GOEIHqLMgoxUVAaWBeo+ecUHG1rIuTuzOSXlYz7Q017azf8u0N+1blV5QblYll2ss28XJSodCxspVyjOeDyypFAkPAaVxldXMNiCNBtxYXhjVC2AwRPC/Um94x0bFQvLL52d81+gy8r1TqE/83x+wLNnx7QMEdTX6qP7z1zXePsjQ4wGvLceINn7SmValwqNTqazZNqrgS9snrGqlMVK7vxMoZCr4xpj1zos38KkIa95RZG65W/TdS6crYFAur9FnCmuhxCqOnssBd+eIadi9o1s+rJuXITkV3TAzZAGU+8BDBOvd/7rR2JL0ZdY3t4aHL4tqxdYgb7pSr2DrJl9K8Q26iiCukvNL/AHG72BR38f6hX+l3IIghe57t1U+XgQPyC2AMEQAGqNH89C/VFBoTAAz2OlJZCnP/SReznOVgqMrfZgoP3ad/hd6a7ol0CkfdjuyP7aJUjbIBvwxWcoysSJzY//zKumeRey4stKRaKiQzQ+E3QDjN/pqeILpVhnnX9bWLOailskNH9/XkuwIRm8rCQu8zfsuU8MIULi6DEA69eiiYMja4utJ5vDO/MEb5fgw2lavZy3ynXpv2Cc5OU0DxJ90x4pL41p3/LspbOJMJnn/bl1XUZwuRSusX2NWn6awlo+JU9l8mWcXhXFrH3C7+0cwP54sYSdgoSLQJ9g0S6qrAkKGWQR3BFaZ2kGxkMHiju8e/9QSHuupw+8uP78McZylIABRq9zY4WTMJmqQVPHYbkozd8AKFx171NLdvnJjxDHwUXtyd1LswepXiIgFNrN+jNUFuFkrhku6Uaw3Sw1oArLumRQaqMwpJzWuZGHzv49CiNaNSNnR++twqFunT778zMItnqBOwE267VyDR8SRXXrjQCZE92UYVQek7yzAeMxbNMqvfmY4AjE9f4WWZ7hBKOu8ysIVltRva6D+Ij+07B1G/LR45SJtYCElpDg4CMoqtwBPNY6qSTdcNeilQ2d3rMDoDSiE68D3v50BbWiq7SXEs+oB0VgAEce4LR5qA0ERVg0SSm7qvXkYSTrG2mHvX8ubi/TrQ9HHisWW4iAtWmSPwPQ+CB7T/aMJw7l9jA7DACqa72UWCTaSRCKkyPeVudfqQGvEOgHl1eo11beGTXOEL93La7Yy4/88C8WOwUfLxLz9LtF62mr1qErjinhFlomb6qPdBciLkF0FRHlmc/2L5G9327pIxGMEZQctgu8hMY1+9QWj9sbpVS+p2rVAeTp2iYYzoraIGYMT24OZgvTd8S9KTa/DJ/qC3veTJMv8HsBdtcUA9sajIYe7piwb+8Cf9vZrf1oCjZlEGlWV5riiH2Gnaodp02X7hsKQZd4MOn5ec4TEsc/juVyc3rSyDc1l9yslvx2vk9JFbSE+ALJBTGcA6E/cA8e+RJxlGMe0KT/xtWNVBHm7jrlBW3J7xiZe84QuxHOcJB43g+0M2iWfryYEq9RU5O5D/cOfCEBfVTIg9927X4upxOoXv5NvchahmnsLmcHFTl0uuOKr2E9FmB3bnXJ7SEQX3HTqMGszytEvw0lwRS/+4s1CSXllKzdEQKGQwDjO0OweLVPZSnaS6Z+XmG0HfMSeWEJLBhyuseFVdUaqfJddMqPGhZSPgN6gz3H9cae0aTYF05fWMzKt8o7MoIHHR+K6sUNtVWpgpZMBa5kCPvcHhf4u19lWhZRsnW6d4HNGlUWoQ0cpyWJDtUVEB00VnKSTE4y4ubLGaTyRDv2SdFflzt4a9aV/0beJjVEdxLdT8w0blFiQp3PJOZ2R7GITHz+nN3p60WC+lZdMI7FjB8q5LpArue3wkI9zCIwHO7h/MOlc7urXz9leN3Ea/+Kd1bYhD//J7J5TKkkYWMiGL55LJwK2ZyyIasPNJIjR2z3XKjKekF6vKJLQloN8zNz2obQZpGxrvaLf4PhnoXb8V5M+vrATtU7SRtkNisiJeZ/xoE4GDMDVxWSWbYbtkUmBzsVxtTgU4iIMJoJqroH2YIgF0DU02ZbTAv8GGPMV6QkS29R3oJWkLEBP2UVr2Pa2rj24pu9FOq8M6veSzo1fzbQ4wHI9wrpngto9YRZTX+6xuJGw4k0jiCDZ9Pavup2zE5jQRposlGn+GElWWizA2AD9USP/hchkVsYpKmbeV43wLJv0fFXOkkV8aylTkXobquXGiDoygsmMhyQGGd0m59J0nNuO0t3tx7wzinn84zMqFclCweP8IrDzpQOwxSbjWp2JNsbPrPuggP2W52adFSiGDsocx4RvW99Cpr1Ph2tlv860piGSmPt1aCzDJA4tpTXt7r4+OqRpQYHU0dBm44aidOKis3bz+xo4aorL1Z0r3wBMS2jGXhdblIB3vLt8oguV1mjTaLxDF7IOtM6LCeSsAIoM3zr27xu+T4pKcvWpiCpUqYXmh/EsbVPOO6PtCUEZ9Tz0VKSxhwRpmFVEfiI8jlOSzLUhbcO1Jmf1+8q2HUcb5LUI2B3PUbLL0Qkz9ex5ZDz/ehWPJcVzTXQSR90MyEyRqPNSvwLwqKeeF4f0s8oYBOtwfLhcnU/7Y1Y9CiIaOtGT517HLdZ129oHvJJjqZpnj1DWxMfKdtwQG3LAM+8gj647Q3OtFFKPTsIb60Loi9TkTP0icxy0tNMtL0z0cQPQKhjeGTGyzWpj42m6a50eK0ga5FAUOxcGp5SxsHznj1x1+1bYnuGVHzr1PFanY4PLe0O3LMNGaub/ojosKmoKnMdr9JJ1Xw4Szn7gqnkjhnQ8i31XHLQlT/oCuT2P47miBpVTn33Vn3M+T9czAcuhJYIWgyhLqPPk9utyMIp5Zn3z3mu9UnhkzlU7aKUvMaH8ImhY1sLAdjs7fU2oUg3E53OHs9darJhwHduo4wGPiFvwf84Tq9+kcasVAFK+QIS1eliavbhfTS9jhzdMz0XL5KJ294m3oUUUL5/n8C8Sy9VrqncOg8y9cEIoXi3l3y+2tIe3W+9pDMB31vgYP01ZbbGbsK7D1vniM+X0UVR3Wc+235027pB+JbTRROS11JYwFs3ANhtQ5Xfe15HsbyaAlfInluhFLdAKMO5mvs/mOt51kVCS4jghkjz2gybsaLSnnxUaj3vLMCQ2ES1CE1w0VT+/joOffisyWWYQLymzqb0EFyAlY7m0oo2KK3MHuHfJxcZKd5LGJyqb08+Ac8UBjDkg9DLczAQe4qMUbdoSMrSliyFLwmoZ4HZ9ZZdquhFsXPwgLgZF3dUjq2PhLNzmvLh6OA/J3DzdNn8I2bH0qC2KWjVJr+90/EM1yC8Nfff+Yy9JJKuZf9E78gx7i07ViFo8Tmxvj5C/HCtLSpFED0D9xnF2wKrjJI675n/aFnyUYXhOgvc1KAhsr81a0kwZimdsws8U1GE4hoNBCzzozzWeyVgv/UTRxbvxrtqQgRMhthQUe6qv79TI5zPQKUeQK9VrcFnr32qu9WkFbg0doOIrfbAB0FtUijlX06wVORxjeo+Z7nr5HAonBDGyJYZDuCTpD5cwlorIJm+d0YJAkHNz5A0QaXRpxY47vS9jU1S1qyk/uHNEJnxOdcZJWZqoJw2NXTRet6XXOUrlCsx+3ikDPzExExnIf9K9yWbRDwO75jxPqL+1Fx5pXbH4JaJO+JSzPfaboQAUvVQpDhEheJ2vK4cNPCHjxzWfPru7g4j1GKN/5H1o+g+SM4FWVW8uaFyHtMWE7PczMXaMgo8QvEpHxax2vMx1wG0RvBiZm3Ou/WaTcF2Q+rlxART0KKzDPyDbnweABMfhjErCW3KmOA9wn1S0LUYWX8+gXMltrk97+xCrmwRk88gt8ws/nakPeO18m7b+vXdssuaOZPPue8VUHYzHZOSi+n3maxxqmNOekhxHJ4WWkpyry0MhwsqlndHowGqROwVGQsbakSn9BN0eGph3CA2wYHD26E8u1EUBHkosw2Bjns+2QvcmyXSle9mgGase/8y9YgArbCENkAG38vCApXH6sbKY8Ps9ENhxltGQoPvM8e1d2XGTZSE9NfpXKXk6WSfVse9xK5zVvIsrtZey/mp7epWLKYtIxY2OtDLh+1wor5mD+mbDViLVvzgqJV44MlzKp41jSZj6WLprvmtDpTU+SpxmjRp2ji/CtMT3dTTYRz3EDeYpvYhhyZ52oiqb6Q/0z5maQvBTsKlUdhpocF6Q1z4RlJ5kKNvWzhizVkO6tkWZu8MNXzdOFdydO8TbH/JLmJvOk/DyShHLOhP+qO6y5B0Xxh4kVaVRylSZ+iuNBY+/tkpPlpubrha0Jchs9zy0SmguN06SmS5T8917rbAqB7RsyQK0MW85dKfI/0i4iIdkRRBVAd9DmMU2htfpWmx5fGhcwCAtskYp69k5WL0JHC1JY0mdGwvcIKYfBwIsSpvf10YSXX7hAcsR0NzQMaG1HmMtjxOeZfrRBF4zOCZ++CqUU/wX2TcZeYg25ZHom04dH/KAFvSWt5To43ju6mf1Br9T87t4tUY54v+jKCkJPH9llzUTvjmGPvSJ349kn9sop38sBfuwPvN1zS6OPlYUaIE7MLQnxNBvG/WoRut7V3smFY08zh0tZYNIRC0XGxw2zLjfwrJpAAyrKJtkErV0Sl3xDJncjgO+YAUQ/3oDUKLbLCgWGbfOGjQm7OHBINxfx7U8j6HxQ3zkvGW623kdPGbOYi8adBLB1yN+fmOnq5V6NI8d8TdS4Ap0krsNJqM/WjjNHYiWSMNUvt1rlOSqu/l2nr2v/5Jn//4Yr//hc7//4YCErlWfPJl8nXq/V9qduKoKaZFDpyOjpSlUm49AAAAAFsvf9y7tEYXGBVRvq/Iwi7auPfyr/z4L7r5w8BS/9LAAW4dhpQ07xoWqRiv+XMEl/FZrMgEnIpXDrZIH6J/6lj//8lruaLH81fH+RfzWMl5IC19aAAAAA',
    leaf1: 'data:image/webp;base64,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',
    leaf2: 'data:image/webp;base64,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',
    petal1: 'data:image/webp;base64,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',
    petal2: 'data:image/webp;base64,UklGRjAFAABXRUJQVlA4WAoAAAAQAAAAKAAAOwAAQUxQSI4CAAABoHRtkyHb1v9FHNu2bdu2z7m2MfLIviPb5sy2bdv2vd0dEd+gUZUVEROA+goAKqgrCnRduW4gIMiowMDuTQGVGgK0P/jZ3/5++/j2kAyYcMPnr9+9X3dAVUTRZM1DrHlHV0gjIkf9wOqntnZBdbeL/2aYuzkvaKZST3FoiRU3C5ZePHJMr+GHPkxaVLvbntA6ik2/0SIi3Mj49q2PSfeobXyzO6SGYNBrrERttyDpFg0aT4ZWibS5nRaNunk0bPyoNxSAYnMpvKHsbkdUCdrcQ4ukxifaQqBY+294Go+/10IhOJ8WiY3nQxQDP6Cne64jFAd6JHf+OAnATbRkEbEv0O8dejrjBYLNFgU0PtkJZ9IK4PxiUpsHC/LX+qEf0gvx346ZPxQionLwnJ+KwcpBG/8pSHm/3UoFKe21R7kQzv/32LfCKMRf6/cs0QvxwfBFvxbCeE/LkR8X5DJ0eZZWAOehkLPo6Zy/TgOW/kVPZny6PdD52bBUHqW9oYJT6KmMb/WAKiZ/RU/kPEsEEJzsiTz+XAQFFEM+oycxXt1CAEDkQloKj1/nQ6sUw7+gJTBe2kSkCoKjK+65eXw5Hopa0uIq5mc8CYK6ilGf0HJyPtRdGoDg2PB8PH5ZBEUj0v1ZWi7Gc1XRsGLHv+45OH+YjAwiLW+n5XKiCjIqZn1Hz+R8qDMyQXHQP+4ZPH5bAEVmkeY30TIYr28ikg2KGd/QG3J+PQOKPEXOyBLHQJGrYuAbtAaMT3QVyQeKg8ruddzL26DIWaTD/bQ6xjvbiuQFwfJf6DWMX06AIj+Vo8vuEeHx174QJBS0vo1uYV4+FoKkgn63sPq8ppIIgjZHvvvvN2e3hSC1AsO2jAcEmQFWUDggfAIAALANAJ0BKikAPAA+ZSaQRaQiIZv8dABABkS1AF+15iIr5CJS7cDnwPQBvAHoAdJP+4npY3QQ81vnm5p9QX+Pf07fIv07GMlMtXQhT8m+emsGD7VZs/035OLx17/FdH4bHwqOfvM+luvl10z+6hKqHkdJBHGJ/AAA/vN6hWotc8eqYoQKFj9PesbS116kYqQb6xE9uSxg+W3ml7l9aO5xvtTvUkBy41feKOC3iG71sSjuHArG+yxL5HmXzQ35XCvv0Buvqq6ZkB4F+27DJ18UU6Y6K6vesZIbIssItU95oDeTPiA/N76ech336BYdWk3G3IiawNKra7p0FwzXDYnA/+oQHoC0wB+8ZSF1L6f7fGvYjLD+Yr2BbCIBtk/F5XoGJpsD8Si3yZXv3X/SKP5sO70kOcSm7Mi/sucmGyKwSANvT/2AlC0Ivjr2cubOUGjRaCgeX04uESumbJ26/QLPc90sTl+U1DdzKHHyfccs2Rps73t9mnczhm3W96QYkRkPb9Wn/HpFTOYEQv6eFSqA8DYPEMQASJoyiPT+SulqgLL5pslNitb4dr5ZIB9Lxgajzq1FzkS+CIF9SGWhkyWV3REl4N/dTXoKY6/NegpHmt3QoQzg+4eK+pUzhNP8+zj6jOrdIOUGvZMtF4ACXOZSGiJV6sImIQsw3Un+mNebvZvKpO1p9fh1MPK3Q1ZIzsDI5Ug8oqFhgoEymGEGXRwtrXdk+9f+Mz2IR7BQJtoDh//snX73+yl/ndlZr/We15zZ/HvOFNfVv2jRjoELqLYQNZuGdKSGwcRyyra+yhnZQS44cXoIV4AX1A8d3a7fj+L0T7F//iz3G7WTNoAAAA=='
  };
  const fx = document.createElement('div');
  fx.className = 'gfx'; fx.setAttribute('aria-hidden', 'true'); gal.append(fx);
  // little bunches that stay tucked on the corners: picture, left %, top %, width
  [['leaf1', -10, 88, 22], ['rose1', -6, 89, 19], ['rose3', 6, 95, 12], ['leaf2', 87, 88, 22], ['rose2', 87, 89, 19], ['rose1', 81, 95, 12], ['white', -5, 16, 13], ['petal2', 1, 11, 5], ['mum', 92, 16, 13], ['petal1', 93, 11, 5]]
    .forEach(([k, x, y, size], n) => {
      const i = new Image(); i.src = GARDEN[k]; i.alt = ''; i.className = 'posy'; i.draggable = false;
      i.style.cssText = `left:${x}%;top:${y}%;--s:${size};--d:${n}`;
      gal.querySelector('.gwrap').append(i);
    });
  function flowerBurst() {
    if (gal.hidden || !fx.animate) return;
    const b = gal.querySelector('.gwall').getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height * 0.5;
    const kinds = ['rose1', 'rose2', 'rose3', 'mum', 'white', 'rose1', 'rose2', 'petal1', 'petal2', 'leaf1', 'leaf2', 'petal1'];
    for (let n = 0; n < 48; n++) {
      const i = document.createElement('img'), size = b.width * rand(0.09, 0.19) * (n % 9 === 0 ? 1.6 : 1);
      const kind = kinds[n % kinds.length]; i.src = GARDEN[kind]; i.alt = ''; i.style.width = size * (kind.startsWith('petal') ? 0.5 : kind.startsWith('leaf') ? 1.2 : 1) + 'px';
      fx.append(i);
      // up and out from between the doors, then they float down
      const a = (n / 48) * Math.PI * 2 + rand(-0.2, 0.2), far = rand(0.25, 0.75) * b.width;
      const dx = Math.cos(a) * far, dy = Math.sin(a) * far * 1.15 - b.height * 0.08, spin = rand(-220, 220), x = cx - size / 2, y = cy - size / 2;
      const at = (px, py, k, turn) => `translate(${x + px}px,${y + py}px) scale(${k}) rotate(${turn}deg)`;
      i.animate([
        { transform: at(rand(-12, 12), rand(-b.height * 0.2, b.height * 0.2), 0.2, 0), opacity: 0 },
        { transform: at(dx, dy, 1.1, spin * 0.6), opacity: 1, offset: 0.4, easing: 'ease-in' },
        { transform: at(dx * 1.12, dy + b.height * 0.1, 1, spin * 0.8), opacity: 1, offset: 0.65, easing: 'ease-in' },
        { transform: at(dx * 1.25, dy + b.height * rand(0.3, 0.55), 0.8, spin), opacity: 0 }
      ], { duration: rand(1300, 1900), delay: rand(0, 260), easing: 'cubic-bezier(.15,.7,.3,1)' }).onfinish = () => i.remove();
    }
  }
  /* ---- the padlock: the key goes in, turns, the loop pops open, the lock drops ---- */
  const lockCv = document.createElement('canvas');
  lockCv.className = 'gunlock'; lockCv.setAttribute('aria-hidden', 'true'); gal.append(lockCv);
  const LOCK_END = 2.6;          // seconds, counted from the moment the doors appear
  let lockRaf = 0, lockShapes = null;
  // key directions: out of the keyhole (toward her, down and to the right), its "up", and its side
  const unit = (v) => { const n = Math.hypot(...v); return v.map((x) => x / n); };
  const KD = unit([0.57, 0.55, 0.61]);
  const KU = unit([0, -1, 0].map((v, i) => v + KD[1] * KD[i]));
  const KS = [KD[1] * KU[2] - KD[2] * KU[1], KD[2] * KU[0] - KD[0] * KU[2], KD[0] * KU[1] - KD[1] * KU[0]];
  const part = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  const soft = (k) => k * k * (3 - 2 * k);
  function drawLock(t) {
    const W = lockCv.clientWidth, H = lockCv.clientHeight, px = Math.min(window.devicePixelRatio || 1, 2);
    if (!W) return;
    if (lockCv.width !== Math.round(W * px) || lockCv.height !== Math.round(H * px)) { lockCv.width = Math.round(W * px); lockCv.height = Math.round(H * px); }
    const g = lockCv.getContext('2d');
    g.setTransform(px, 0, 0, px, 0, 0); g.clearRect(0, 0, W, H);
    if (t >= LOCK_END) return;
    if (!lockShapes) lockShapes = {
      body: new Path2D('M40 77C12 61 6 48 10 38c5-12 22-11 30 0 8-11 25-12 30 0 4 10-2 23-30 39z'),
      slot: new Path2D('M37 50h6l3 14H34z')
    };
    const box = gal.querySelector('.gwrap').getBoundingClientRect(), size = box.width * 0.26;
    const u = (size / 80) * (1 + 0.4 * soft(part(t, 0.05, 0.6)));          // leans in for a closer look
    const bump = 1 - 0.06 * Math.sin(Math.PI * part(t, 0.86, 1.0));         // the key hits the end
    const strain = t > 1.04 && t < 1.24 ? Math.sin(t * 95) * 0.9 : 0;
    const fall = part(t, 1.95, 2.55);
    g.save();
    g.globalAlpha = 1 - part(t, 2.35, 2.55);
    g.translate(box.left + box.width / 2, box.top + box.height * 0.52 + fall * fall * H * 0.6);
    g.scale(u * bump, u * bump);
    g.translate(strain, 0);
    g.rotate(fall * 0.55);
    g.translate(-40, -40);
    g.lineCap = 'round'; g.lineJoin = 'round';

    // the loop: lifts out of the lock, then swings aside on its long leg
    const lift = -16 * soft(part(t, 1.45, 1.62)), open = 1 - 1.55 * soft(part(t, 1.62, 1.86));
    const loop = new Path2D(`M24 ${50 + lift}V${24 + lift}A${Math.max(0.01, 16 * Math.abs(open))} 16 0 0 ${open >= 0 ? 1 : 0} ${24 + 32 * open} ${24 + lift}V${38 + lift}`);
    g.strokeStyle = '#c98d33'; g.lineWidth = 8.5; g.stroke(loop);
    g.strokeStyle = '#f0c46a'; g.lineWidth = 6.5; g.stroke(loop);

    // the body, with a round keyway that turns together with the key
    g.shadowColor = 'rgba(90,0,45,.4)'; g.shadowBlur = 8 * px; g.shadowOffsetY = 5 * px;
    g.fillStyle = '#ffd25e'; g.fill(lockShapes.body);
    g.shadowColor = 'transparent';
    g.strokeStyle = '#c98d33'; g.lineWidth = 3; g.stroke(lockShapes.body);
    let turn = 16 * soft(part(t, 1.04, 1.15)) - 5 * soft(part(t, 1.15, 1.22));
    turn += 76 * soft(part(t, 1.24, 1.32)) - 7 * soft(part(t, 1.32, 1.42));
    const th = (turn * Math.PI) / 180;
    g.beginPath(); g.arc(40, 48, 11, 0, 7); g.fillStyle = '#f4be49'; g.fill(); g.lineWidth = 1.5; g.stroke();
    g.save(); g.translate(40, 48); g.rotate(th); g.translate(-40, -48);
    g.fillStyle = '#7a3a12'; g.beginPath(); g.arc(40, 48, 6, 0, 7); g.fill(); g.fill(lockShapes.slot);
    g.restore();

    // the key, drawn in depth: whatever is past the face of the lock is hidden inside it
    const come = soft(part(t, 0.1, 0.56)), push = part(t, 0.62, 0.86) ** 1.6;
    if (t > 0.1) {
      g.globalAlpha *= part(t, 0.1, 0.26);
      const tip = 72 - 44 * come - 50 * push;
      const roll = th - (1 - come) * 0.9;                                    // it straightens up as it lines up
      const side = [0, 1, 2].map((i) => KS[i] * Math.cos(roll) - KU[i] * Math.sin(roll));
      const up = [0, 1, 2].map((i) => KU[i] * Math.cos(roll) + KS[i] * Math.sin(roll));
      const see = (a, h, w) => {
        const x = KD[0] * a + up[0] * h + side[0] * w, y = KD[1] * a + up[1] * h + side[1] * w, z = KD[2] * a + up[2] * h + side[2] * w;
        const k = 320 / (320 - z);
        return [40 + x * k + (1 - come) * 14, 48 + y * k + (1 - come) * 18];
      };
      const tube = (pts, r) => {
        const path = new Path2D();
        let pen = false;
        for (let i = 1; i < pts.length; i++) {
          let a = pts[i - 1], b = pts[i];
          if (a[0] <= 0 && b[0] <= 0) { pen = false; continue; }
          const cut = (from, to) => from.map((v, j) => v + (to[j] - v) * (-from[0] / (to[0] - from[0])));
          if (a[0] < 0) { a = cut(a, b); pen = false; }
          const gone = b[0] < 0;
          if (gone) b = cut(a, b);
          if (!pen) path.moveTo(...see(...a));
          path.lineTo(...see(...b));
          pen = !gone;
        }
        g.strokeStyle = '#a8690f'; g.lineWidth = r * 2 + 2; g.stroke(path);
        g.strokeStyle = '#ffc640'; g.lineWidth = r * 2; g.stroke(path);
        g.save(); g.translate(-r * 0.25, -r * 0.35); g.strokeStyle = '#fff0b4'; g.lineWidth = r * 0.6; g.stroke(path); g.restore();
      };
      tube([[tip + 5, 0, 0], [tip + 5, -10, 0], [tip + 10, -10, 0], [tip + 10, -3, 0]], 2.4);      // teeth
      tube([[tip + 17, 0, 0], [tip + 17, -9, 0]], 2.4);
      tube([[tip, 0, 0], [tip + 46, 0, 0]], 3.4);                                                    // stem
      tube([[tip + 43, 0, 0], [tip + 48, 0, 0]], 5);
      const bow = [];
      for (let i = 0; i <= 40; i++) {
        const q = (i / 40) * Math.PI * 2 + Math.PI;
        bow.push([tip + 66 + (13 * Math.cos(q) - 5 * Math.cos(2 * q) - 2 * Math.cos(3 * q) - Math.cos(4 * q)) * 1.05, 16 * Math.sin(q) ** 3 * 1.05, 0]);
      }
      tube(bow, 3.8);
      if (tip + 47 > 0) {                                                        // Teddy's pink ribbon
        const [x, y] = see(tip + 47, 0, 0);
        g.fillStyle = '#ec3f7d'; g.strokeStyle = '#b81f5c'; g.lineWidth = 1;
        [-1, 1].forEach((d) => { g.beginPath(); g.ellipse(x + d * 6.5, y - d * 3.5, 5.5, 3.6, -0.5 + d * 0.3, 0, 7); g.fill(); g.stroke(); });
        g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); g.stroke();
      }
    }
    // click!
    const spark = part(t, 1.29, 1.55);
    if (spark > 0 && spark < 1) {
      g.globalAlpha = 1 - spark; g.strokeStyle = '#fff'; g.lineWidth = 2.6;
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI * 1.15 + i * 0.36, r0 = 20 + spark * 14, r1 = r0 + 7 * (1 - spark);
        g.beginPath(); g.moveTo(40 + Math.cos(a) * r0, 48 + Math.sin(a) * r0); g.lineTo(40 + Math.cos(a) * r1, 48 + Math.sin(a) * r1); g.stroke();
      }
    }
    g.restore();
  }
  function runLock() {
    const from = performance.now();
    const step = () => {
      const t = (performance.now() - from) / 1000;
      drawLock(t);
      lockRaf = t < LOCK_END && !gal.hidden && !gal.classList.contains('now') ? requestAnimationFrame(step) : 0;
    };
    cancelAnimationFrame(lockRaf); step();
  }
  function stopLock() { cancelAnimationFrame(lockRaf); lockRaf = 0; lockCv.width = lockCv.width; }
  /* ---- soft petals that keep falling while the garden is open ---- */
  const fall = document.createElement('div');
  fall.className = 'gfall'; fall.setAttribute('aria-hidden', 'true'); gal.append(fall);
  function startPetals() {
    if (gal.hidden || still || fall.childElementCount) return;
    const COUNT = Math.min(innerWidth, innerHeight) < 600 ? 8 : 14;
    for (let n = 0; n < COUNT; n++) {
      const lane = document.createElement('span'), i = document.createElement('img');
      const bloom = n % 6 === 3, slow = rand(15, 25);
      lane.style.left = `${((n * 3) % COUNT + rand(0.15, 0.85)) / COUNT * 92}%`;
      lane.style.animationDuration = `${slow}s`;
      lane.style.animationDelay = `${-slow * ((n + rand(0, 0.6)) / COUNT) * 0.8}s`;   // each one starts at a different height
      i.src = bloom ? GARDEN.rose2 : GARDEN[n % 2 ? 'petal2' : 'petal1']; i.alt = '';
      i.style.width = `${bloom ? 30 : rand(16, 28)}px`;
      i.style.animationDelay = `${-rand(0, 9)}s`;
      lane.append(i); fall.append(lane);
    }
  }
  function skipShow() {
    gal.classList.add('now');
    galTimers.forEach(clearTimeout); galTimers = [];
    fx.textContent = '';
    stopLock();
    startPetals();
  }
  function openGallery() {
    if (!gal.hidden || !keyGot) return;
    SFX.unlock(); SFX.tick(); FX.pause(true); galAt = performance.now();
    gal.classList.remove('open', 'now'); $('galMsg').textContent = '';
    gal.hidden = false; gal.scrollTop = 0; buttons();
    void gal.offsetWidth; gal.classList.add('open');
    if (still) { gal.classList.add('now'); return; }   // calm: the open garden with its flowers, nothing flying
    runLock();
    galTimers = [[850, () => SFX.tick()], [1280, () => SFX.snap()], [1520, () => SFX.knock()], [2350, () => { SFX.whoosh(); SFX.toy('tree'); flowerBurst(); }], [3300, () => startPetals()], ...[0, 1, 2, 3].map((n) => [3700 + n * 300, () => SFX.tick()])].map(([ms, f]) => setTimeout(f, ms));
  }
  function closeGallery() {
    galTimers.forEach(clearTimeout); galTimers = [];
    fx.textContent = ''; fall.textContent = '';
    stopLock();
    gal.hidden = true;
  }

  /* ---- photos that jump out of the gift ---- */
  const shots = document.createElement('div');
  shots.className = 'shots'; shots.hidden = true;
  $('stage').appendChild(shots);
  const polaroid = (p) => { const s = document.createElement('span'), i = new Image(), e = document.createElement('em'); s.className = 'pol'; i.src = p.src; i.alt = ''; i.draggable = false; e.textContent = p.note; if (p.note.length > 12) e.style.fontSize = `calc(var(--w) * ${(2.04 / p.note.length).toFixed(3)})`; s.append(i, e); return s; };
  const cards = window.PHOTOS.map((p, n) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'shot';
    b.setAttribute('aria-label', 'Open photo: ' + p.note);
    b.style.setProperty('--n', n); b.style.setProperty('--tilt', [-6, 4, -3, 6][n % 4] + 'deg');
    b.append(polaroid(p));
    b.onclick = () => showBig(n);
    shots.append(b);
    return b;
  });
  const flying = [];
  // 1. they burst out and hang in an arc behind Teddy
  function photosOut() {
    if (stage !== 3) return;
    shots.hidden = false; shots.classList.remove('down');
    if (still || !three) { photosDown(); return; }
    SFX.snap();
    const [x, y] = three.spot(), base = shots.offsetTop, last = cards.length - 1;
    cards.forEach((b, n) => {
      const cx = b.offsetLeft + b.offsetWidth / 2, cy = base + b.offsetTop + b.offsetHeight / 2;
      const k = last ? n / last : 0.5, edge = Math.abs(k - 0.5) * 2;
      const to = [innerWidth * (0.14 + 0.72 * k) - cx, innerHeight * (0.285 + 0.085 * edge * edge) - cy], from = [x - cx, y - cy];
      const at = (p, s, r) => `translate(${p[0]}px,${p[1]}px) scale(${s}) rotate(${r}deg)`;
      const lean = (k - 0.5) * 26;
      flying[n] = b.animate([
        { opacity: 0, transform: at(from, 0.1, -lean * 6) },
        { opacity: 1, transform: at([from[0] + (to[0] - from[0]) * 0.5, to[1] - 40], 0.75, -lean), offset: 0.45, easing: 'ease-out' },
        { opacity: 1, transform: at([to[0], to[1] - 8], 1.1, lean * 1.3), offset: 0.78 },
        { opacity: 1, transform: at(to, 1, lean) }
      ], { duration: 900, delay: n * 110, fill: 'both', easing: 'cubic-bezier(.2,.7,.4,1)' });
    });
  }
  // 2. when Teddy hops down, they float to the snow in front, where she can tap them
  function photosDown() {
    if (stage !== 3) return;
    shots.hidden = false;
    let left = cards.length;
    const landed = () => { left -= 1; if (!left && stage === 3) shots.classList.add('down'); };
    cards.forEach((b, n) => {
      const now = getComputedStyle(b).transform;
      b.style.opacity = 1;
      if (still || !flying[n]) { landed(); return; }
      flying[n].cancel();
      flying[n] = null;
      const side = n < cards.length / 2 ? -1 : 1;
      b.animate([
        { transform: now },
        { transform: `translate(${side * 22}px,${-innerHeight * 0.2}px) rotate(${side * 16}deg)`, offset: 0.55 },
        { transform: `translate(${-side * 8}px,-16px) rotate(${-side * 6}deg)`, offset: 0.85 },
        { transform: 'none' }
      ], { duration: 1500, delay: n * 130, fill: 'backwards', easing: 'ease-in-out' }).onfinish = landed;
    });
  }
  function photosAway() {
    shots.hidden = true; shots.classList.remove('down');
    cards.forEach((b, n) => { b.getAnimations().forEach((a) => { a.onfinish = null; a.cancel(); }); b.style.opacity = ''; flying[n] = null; });
  }
  // 3. a tap makes one big; tapping the big one goes to the next
  let bigAt = 0;
  function showBig(n) {
    bigAt = n % window.PHOTOS.length;
    const p = window.PHOTOS[bigAt];
    $('bigImg').src = p.src; $('bigImg').alt = p.note; $('bigNote').textContent = p.note;
    $('big').hidden = false;
    SFX.unlock(); SFX.snap();
    if (!still) $('bigPic').animate([{ transform: 'scale(.4) rotate(-14deg)', opacity: 0 }, { transform: 'scale(1.05) rotate(2deg)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
    buttons();
  }
  $('bigPic').onclick = () => showBig(bigAt + 1);
  $('big').onclick = (e) => { if (e.target === $('big')) $('close').click(); };
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('close').hidden) $('close').click(); });

  function words() {
    const [t, s] = COPY[stage];
    const top = $('top');
    $('title').hidden = stage === 3;
    $('sub').hidden = stage === 3;
    if (stage !== 3) { $('greet').hidden = true; $('greet').textContent = ''; }
    $('title').textContent = t;
    $('sub').textContent = s;
    for (const el of [$('title'), $('sub')]) {
      el.classList.remove('in');
      void el.offsetWidth;
      el.classList.add('in');
    }
  }

  function buttons() {
    const photo = !$('big').hidden, album = !gal.hidden, letter = photo || album || !$('lay').hidden;
    $('close').firstChild.data = album ? 'Close garden' : photo ? 'Close photo' : 'Close letter';
    flatKey.hidden = !(keyGot && !three) || letter;
    $('go').hidden = stage === 3 || stage === 1 || (stage === 2 && busy) || letter;
    $('goText').textContent = COPY[stage][2];
    $('go').dataset.step = stage;
    $('read').classList.toggle('show', !three);   // no 3D means no envelope to tap
    $('read').hidden = !torn || letter;
    $('again').hidden = !torn || letter;
    $('close').hidden = !letter;
    $('mute').hidden = letter;
    $('top').style.visibility = letter ? 'hidden' : '';
  }

  // the noise and sparkle for each tap
  function cheer(s) {
    const [x, y] = three ? three.spot() : [innerWidth / 2, innerHeight * 0.55];
    if (s === 1) { SFX.tick(); SFX.ribbon(); if (!still) setTimeout(() => { SFX.snap(); SFX.whoosh(); FX.sparkle(x, y, 90); }, 1010); }
    if (s === 2) {
      SFX.tick();
      if (still || !three) { SFX.lid(); FX.sparkle(x, y, 120); }
      else {
        SFX.knock(); setTimeout(() => SFX.knock(), 450);
        setTimeout(() => SFX.toy('teddy'), 1000);
        setTimeout(() => { SFX.lid(); FX.sparkle(x, y, 120); }, 2900);
      }
    }
    if (s === 3) {
      SFX.tick(); SFX.suspense();
      const bang = () => { if (stage !== 3) return; SFX.wow(); SFX.song(2.4); FX.midnight(); };
      if (still) bang(); else setTimeout(bang, 950);
    }
  }

  // the picture that stands in for the 3D
  let gaveUp = false, tapped = false;
  function picture(on) {
    const want = `scene-${[0, 0, 1, 3][stage]}.webp`;
    if (on && $('pic').getAttribute('src') !== want) $('pic').src = want;
    $('pic').classList.toggle('off', !on);
  }
  function next() {
    if (busy || stage >= 3 || !$('lay').hidden) return;
    SFX.unlock();
    if (!three && !gaveUp) { tapped = true; return; }     // tapped early: it opens as soon as the 3D is ready
    step();
  }
  function step() {
    busy = true;
    stage += 1;
    cheer(stage);
    const wait = still ? 0 : three ? three.play(stage, onOpen, onCalendar) : 900;
    if (still && three) three.play(stage, onOpen, onCalendar);
    // a phone that cannot draw 3D skips the calendar and goes straight to the letter
    if (!three && stage === 3) setTimeout(() => { onOpen(); torn = true; buttons(); photosDown(); }, still ? 0 : 2200);
    if (stage === 1) setTimeout(step, wait);                       // the bears open the lid by themselves
    else setTimeout(() => { busy = false; if (stage === 2) { words(); buttons(); } }, wait);
    if (stage !== 2) words();
    buttons();
    if (!three) picture(true);
  }

  // flowers on the letter, cut from the same flower sheet as the garden
  const card = $('card');
  [[-30, -30, 92, 0, -10], [44, -34, 62, 2, 20], [-30, 36, 56, 3, 30], [null, null, 90, 1, 14, -28, -30], [null, null, 64, 0, 0, 46, -30], [null, null, 58, 4, -20, -26, 40]].forEach(([l, t, s, k, r, ri, bo]) => {
    const i = document.createElement('i');
    i.className = 'fl';
    i.setAttribute('aria-hidden', 'true');
    Object.assign(i.style, {
      width: s + 'px', height: s + 'px', rotate: r + 'deg',
      backgroundImage: `url(${window.ART.flowers})`,
      backgroundPosition: `${(k % 3) * 50}% ${Math.floor(k / 3) * 50}%`
    });
    if (l !== null) { i.style.left = l + 'px'; i.style.top = t + 'px'; }
    else { i.style.right = ri + 'px'; i.style.bottom = bo + 'px'; }
    card.appendChild(i);
  });

  $('go').onclick = next;
  /* ---- opening the letter: it flies over, the heart pops, and the paper slides out and unfolds ---- */
  const HEART = (fill) => `<svg viewBox="0 0 40 38"><path d="M20 36C2 24 1 13 4 7.500 8 .5 17 2 20 9c3-7 12-8.500 16-1.500 3 5.500 2 16.500-16 28.500z" fill="${fill}"/><path d="M8 13c.5-4 3-6 6-5.500" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>`;
  const ENV = {
    back: '<svg viewBox="0 0 300 198"><rect x="1" y="1" width="298" height="196" rx="12" fill="#f58fb4"/><g fill="#ffb9d1">' + Array.from({ length: 40 }, (_, i) => `<circle cx="${18 + (i % 10) * 29.500 + (Math.floor(i / 10) % 2) * 14}" cy="${20 + Math.floor(i / 10) * 32}" r="4"/>`).join('') + '</g></svg>',
    lid: '<svg viewBox="0 0 300 112"><path d="M8 1H292Q300 2 294 9L164 105Q150 115 136 105L6 9Q0 2 8 1Z" fill="#ffd0e0" stroke="#f49abb" stroke-width="2"/></svg>',
    lidIn: '<svg viewBox="0 0 300 112"><path d="M8 1H292Q300 2 294 9L164 105Q150 115 136 105L6 9Q0 2 8 1Z" fill="#ff9dbf"/><g fill="#ffc4d9"><circle cx="150" cy="82" r="5"/><circle cx="120" cy="56" r="5"/><circle cx="180" cy="56" r="5"/><circle cx="90" cy="28" r="5"/><circle cx="150" cy="30" r="5"/><circle cx="210" cy="28" r="5"/></g></svg>',
    pocket: '<svg viewBox="0 0 300 198"><path d="M1 8 158 112 1 192Z" fill="#fff4f2"/><path d="M299 8 142 112 299 192Z" fill="#fff4f2"/><path d="M4 190 136 92Q150 82 164 92L296 190Q292 197 286 197H14Q8 197 4 190Z" fill="#fffdfa" stroke="#f6c3d4" stroke-width="2"/><path d="M1 8 128 98M299 8 172 98" stroke="#f6c3d4" stroke-width="2"/></svg>'
  };
  let letterAnims = [], letterBits = [], letterSounds = [], letterOpen = false;
  function letterDone() {
    letterSounds.forEach(clearTimeout); letterSounds = [];
    letterAnims.forEach((a) => { try { a.cancel(); } catch (e) { /* already gone */ } }); letterAnims = [];
    letterBits.forEach((b) => b.remove()); letterBits = [];
    const lines = $('card').querySelectorAll('.date,h2,p');
    lines.forEach((el) => { for (const k of ['maskImage', 'maskRepeat', 'maskPosition', 'maskSize', 'webkitMaskImage', 'webkitMaskRepeat', 'webkitMaskPosition', 'webkitMaskSize']) el.style[k] = ''; });
    $('lay').style.overflowY = '';
  }
  function letterPlay() {
    const note = $('note'), card = $('card'), lay = $('lay');
    if (still || !three || !note.animate) return;
    lay.style.overflowY = 'hidden';
    const box = note.getBoundingClientRect(), W = innerWidth, Hh = innerHeight;
    const [sx, sy, sw] = three.envSpot();
    const ew = Math.min(W * 0.76, 330, Hh * 0.62), eh = ew * 0.66;
    // the middle of the screen, measured from the middle of the paper
    const cy = Hh * 0.52 - (box.top + box.height / 2);
    const run = (el, frames, delay, duration, easing = 'ease') => { const a = el.animate(frames, { delay, duration, easing, fill: 'both' }); letterAnims.push(a); return a; };
    const part = (html, w, h, z, dy = 0) => { const d = document.createElement('div'); d.className = 'part'; d.innerHTML = html; Object.assign(d.style, { width: w + 'px', height: h + 'px', marginLeft: -w / 2 + 'px', marginTop: cy - eh / 2 + dy + 'px', zIndex: z }); note.append(d); letterBits.push(d); return d; };
    const back = part(ENV.back, ew, eh, 1), lidIn = part(ENV.lidIn, ew, ew * 0.373, 2), pocket = part(ENV.pocket, ew, eh, 4), lid = part(ENV.lid, ew, ew * 0.373, 5);
    const sealSize = ew * 0.2, seal = part(HEART('#e8437c'), sealSize, sealSize, 6, ew * 0.373 - sealSize * 0.72);
    pocket.style.filter = 'drop-shadow(0 16px 22px rgba(30,0,40,.35))'; seal.style.filter = 'drop-shadow(0 3px 3px rgba(120,0,50,.4))';
    run(lay, [{ backgroundColor: 'rgba(34,8,47,0)' }, { backgroundColor: 'rgba(34,8,47,.7)' }], 0, 700);

    // 1. it leaves the sky and swings over to her
    const dx = sx - W / 2, dy = sy - Hh * 0.52, k0 = sw / ew;
    [back, pocket, lid, seal].forEach((el) => {
      const mid = eh / 2 - (parseFloat(el.style.marginTop) - (cy - eh / 2)); el.style.transformOrigin = `50% ${mid}px`;
      run(el, [
        { transform: `translate(${dx}px,${dy}px) scale(${k0}) rotate(-4deg)` },
        { transform: `translate(${dx * 0.7 + 30}px,${dy - 26}px) scale(${k0 * 1.25}) rotate(10deg)`, offset: 0.3 },
        { transform: 'translate(0,14px) scale(1.09) rotate(-5deg)', offset: 0.72 },
        { transform: 'translate(0,-5px) scale(.98) rotate(2deg)', offset: 0.88 },
        { transform: 'none' }], 0, 900, 'ease-in-out');
    });
    // 2. the heart beats twice, then pops
    const beat = run(seal.firstChild, [{ transform: 'scale(1)' }, { transform: 'scale(1.28)', offset: 0.18 }, { transform: 'scale(1)', offset: 0.34 }, { transform: 'scale(1.36)', offset: 0.54 }, { transform: 'scale(1)', offset: 0.7 }, { transform: 'scale(1.75) rotate(-8deg)', opacity: 1, offset: 0.9 }, { transform: 'scale(.2) rotate(20deg)', opacity: 0 }], 950, 1050, 'ease-in-out');
    seal.firstChild.style.transformOrigin = '50% 50%';
    const burst = (n, x, y, delay, far) => {
      for (let i = 0; i < n; i++) {
        const h = document.createElement('div'), s = 12 + Math.random() * 16, a = (i / n) * 6.283 + Math.random() * 0.4, f = far * (0.6 + Math.random() * 0.6);
        h.className = 'puff'; h.innerHTML = HEART(['#ff6fa5', '#ff9dc0', '#fff', '#e8437c'][i % 4]);
        Object.assign(h.style, { width: s + 'px', marginLeft: x - s / 2 + 'px', marginTop: y - s / 2 + 'px' });
        note.append(h); letterBits.push(h);
        run(h, [{ transform: 'scale(0)', opacity: 0 }, { transform: `translate(${Math.cos(a) * f * 0.8}px,${Math.sin(a) * f * 0.8}px) scale(1.1)`, opacity: 1, offset: 0.35 }, { transform: `translate(${Math.cos(a) * f}px,${Math.sin(a) * f + 50}px) scale(.5) rotate(${a * 40}deg)`, opacity: 0 }], delay, 1150, 'ease-out');
      }
    };
    burst(16, 0, cy - eh / 2 + ew * 0.373 - sealSize * 0.25, 1880, ew * 0.42);
    // 3. the flap swings up
    lidIn.style.marginTop = cy - eh / 2 - ew * 0.373 + 'px'; lidIn.firstChild.style.transform = 'scaleY(-1)';
    lidIn.style.transformOrigin = '50% 100%';
    lid.firstChild.style.transformOrigin = '50% 0';
    run(lid.firstChild, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], 1980, 190, 'ease-in');
    run(lidIn, [{ transform: 'scaleY(0)', opacity: 0 }, { transform: 'scaleY(.02)', opacity: 1, offset: 0.02 }, { transform: 'scaleY(1.08)', opacity: 1, offset: 0.7 }, { transform: 'scaleY(1)', opacity: 1 }], 2170, 300, 'ease-out');

    // 4. the folded paper slides out, then comes to her while the envelope drops away
    const fold = document.createElement('div'); fold.className = 'fold'; fold.innerHTML = '<i></i><i></i><i></i>';
    note.append(fold); letterBits.push(fold);
    const s0 = Math.min(ew * 0.88 / box.width, eh * 0.86 / (box.height / 3));
    const T0 = 2420;
    run(fold, [
      { transform: `translateY(${cy + eh * 0.03}px) scale(${s0})`, opacity: 0 },
      { transform: `translateY(${cy + eh * 0.03}px) scale(${s0})`, opacity: 1, offset: 0.01 },
      { transform: `translateY(${cy - eh * 0.6}px) scale(${s0}) rotate(-1.5deg)`, offset: 0.55, easing: 'ease-in-out' },
      { transform: 'none', opacity: 1 }], T0, 1250, 'cubic-bezier(.3,0,.3,1)');
    [back, pocket, lidIn].forEach((el) => run(el, [{ translate: '0 0', rotate: '0deg', opacity: 1 }, { translate: `0 ${Hh * 0.75}px`, rotate: '-9deg', opacity: 0.6 }, { translate: `0 ${Hh}px`, rotate: '-9deg', opacity: 0 }], T0 + 720, 700, 'ease-in'));
    // 5. it unfolds, bottom first and then the top
    const [, low, high] = fold.children, T1 = T0 + 1080;
    const open = (el, from, over, delay) => run(el, [
      { transform: `perspective(1100px) rotateX(${from}deg)`, filter: 'brightness(.97)' },
      { transform: `perspective(1100px) rotateX(${from / 2}deg)`, filter: 'brightness(.9)', offset: 0.45 },
      { transform: `perspective(1100px) rotateX(${over}deg)`, filter: 'brightness(1.02)', offset: 0.82 },
      { transform: 'perspective(1100px) rotateX(0deg)', filter: 'brightness(1)' }], delay, 620, 'ease-in-out');
    open(low, 179, -9, T1); open(high, -179, 9, T1 + 330);
    // 6. flowers bloom on the corners and the words are written, line by line
    const T2 = T1 + 960;
    run(card, [{ opacity: 0 }, { opacity: 1 }], T2 - 30, 60, 'linear');
    // take the folded paper away for real: iPhones kept it lying on top of the words
    letterSounds.push(setTimeout(() => fold.remove(), T2 + 60));
    card.querySelectorAll('.fl').forEach((f, i) => run(f, [{ scale: '0', rotate: '-80deg' }, { scale: '1.2', rotate: '8deg', offset: 0.7 }, { scale: '1', rotate: '0deg' }], T2 + 40 + i * 110, 560, 'ease-out'));
    let at = T2 + 260;
    card.querySelectorAll('.date,h2,p').forEach((el) => {
      const cs = getComputedStyle(el), line = parseFloat(cs.lineHeight), w = el.clientWidth;
      const n = Math.max(1, Math.round(el.clientHeight / line)), time = Math.max(320, el.textContent.length * 24);
      const many = (f) => Array.from({ length: n }, (_, i) => f(i)).join(', ');
      const soft = 'linear-gradient(90deg, #000 82%, transparent)', set = (k, val) => { el.style['mask' + k] = val; el.style['webkitMask' + k] = val; };
      set('Image', many(() => soft)); set('Repeat', 'no-repeat'); set('Position', many((i) => `0px ${i * line}px`));
      const full = w * 1.25, key = 'maskSize' in el.style ? 'maskSize' : 'webkitMaskSize';
      run(el, Array.from({ length: n + 1 }, (_, k) => ({ [key]: many((i) => `${i < k ? full : 0}px ${line + 1}px`) })), at, time, 'linear');
      at += time + 170;
    });
    // 7. a last little shower of hearts after "Always yours"
    burst(12, -box.width * 0.18, box.height * 0.36, at - 100, 110);

    [[60, () => SFX.whoosh()], [1120, () => SFX.beat()], [1500, () => SFX.beat()], [1900, () => { SFX.snap(); SFX.toy('tree'); }], [2450, () => SFX.paper()], [T1, () => SFX.whoosh()], [T1 + 330, () => SFX.whoosh()], [at - 60, () => SFX.toy('tree')]]
      .forEach(([ms, f]) => letterSounds.push(setTimeout(f, ms)));
    letterSounds.push(setTimeout(letterDone, at + 1200));
  }
  function openLetter() {
    if (!$('lay').hidden) return;
    SFX.unlock(); SFX.stop(); FX.pause(true); $('lay').hidden = false; $('lay').scrollTop = 0; buttons();
    letterDone(); letterOpen = true;
    if (three) three.envShow(false);
    letterPlay();
    if (!letterAnims.length) SFX.paper();
  }
  // no need to wait: a tap shows the whole letter
  $('lay').addEventListener('click', () => { if (letterOpen && letterAnims.length) letterDone(); });
  function closeLetter() {
    letterDone(); letterOpen = false;
    const end = () => { $('lay').hidden = true; if (three) three.envShow(true); buttons(); giveKey(); };
    if (still || !three || !$('note').animate) { end(); return; }
    // the paper folds itself small and flies back into its envelope
    const b = $('note').getBoundingClientRect(), [x, y, w] = three.envSpot();
    SFX.whoosh();
    $('lay').style.overflowY = 'hidden';
    $('lay').animate([{ backgroundColor: 'rgba(34,8,47,.66)' }, { backgroundColor: 'rgba(34,8,47,0)' }], { duration: 480, fill: 'none' });
    $('note').animate([{ transform: 'none' }, { transform: 'scale(.86,.5) rotate(2deg)', offset: 0.35 }, { transform: `translate(${x - b.left - b.width / 2}px,${y - b.top - b.height / 2}px) scale(${w / b.width * 0.8},${w * 0.45 / b.height}) rotate(-6deg)` }], { duration: 480, easing: 'ease-in' }).onfinish = () => { $('lay').style.overflowY = ''; end(); };
  }
  $('read').onclick = openLetter;
  $('close').onclick = () => { SFX.tick(); FX.pause(false); $('big').hidden = true; closeGallery(); if (letterOpen) closeLetter(); else buttons(); };
  $('mute').onclick = () => {
    SFX.unlock();
    const off = SFX.toggle();
    $('mute').setAttribute('aria-pressed', String(off));
    $('mute').setAttribute('aria-label', off ? 'Turn sound on' : 'Turn sound off');
  };
  $('again').onclick = () => {
    stage = 0; busy = false; opened = false; calReady = false; torn = false; plays += 1;
    SFX.stop(); SFX.tick(); FX.clear(); photosAway(); closeGallery(); keyGot = false;
    if (three) three.reset(); else picture(true);
    words(); buttons();
  };

  /* ---------------- the 3D scene ---------------- */
  function load(src) {
    return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  }

  async function build() {
    const [photo, sheet] = await Promise.all([load(window.ART.teddy), load(window.ART.flowers)]);
    const teddyImg = window.BLOOMS.teddy(photo);
    window.ART.teddy = teddyImg.toDataURL();
    if (document.fonts) {
      await Promise.all([document.fonts.load('700 80px Caveat'), document.fonts.load('400 60px "Yeseva One"'), document.fonts.load('800 50px Nunito')]).catch(() => {});
    }
    const T = window.THREE;
    let renderer;
    // keeps trying by itself: nice settings first, then simpler ones
    for (let go = 0; go < 8 && !renderer; go++) {
      if (go) await new Promise((ok) => setTimeout(ok, 700));
      for (const o of [{ antialias: true, alpha: true }, { antialias: false, alpha: true }, { antialias: false, alpha: true, precision: 'mediump', powerPreference: 'low-power' }]) {
        try { renderer = new T.WebGLRenderer(o); break; } catch (e) { /* try the next one */ }
      }
    }
    if (!renderer) throw new Error('This browser cannot draw 3D');
    // a phone low on memory can switch the 3D off: the picture covers the gap while it comes back
    let lost = 0;
    renderer.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault(); picture(true); renderer.domElement.style.visibility = 'hidden';
      lost = setTimeout(() => {
        let again = false;
        try { again = !sessionStorage.getItem('again3d'); sessionStorage.setItem('again3d', '1'); } catch (x) { /* no storage */ }
        if (again) location.reload();
      }, 3000);
    });
    renderer.domElement.addEventListener('webglcontextrestored', () => { clearTimeout(lost); setTimeout(() => { renderer.domElement.style.visibility = ''; picture(false); }, 300); });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    $('stage').appendChild(renderer.domElement);

    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(30, 1, 0.1, 200);
    const world = new T.Group();       // the island and everything on it, turns when dragged
    scene.add(world);

    const lin = (hex) => new T.Color(hex).convertSRGBToLinear();
    scene.add(new T.HemisphereLight(lin(0xffffff), lin(0x8a4a82), 0.35));
    const sun = new T.DirectionalLight(lin(0xfff1e2), 0.95);
    sun.position.set(4, 9, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 });
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.02;
    scene.add(sun);
    const rim = new T.DirectionalLight(lin(0xff9ac8), 0.55);
    rim.position.set(-6, 3, -4);
    scene.add(rim);
    const glowLight = new T.PointLight(lin(0xffcf8a), 0, 7);
    glowLight.position.set(0, 1.5, 0);
    world.add(glowLight);

    /* ---- little helpers ---- */
    const C = (hex) => new T.Color(hex).convertSRGBToLinear();
    const cv = (w, h, draw) => {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      draw(c.getContext('2d'), w, h);
      return c;
    };
    const tex = (c, data) => {
      const t = new T.CanvasTexture(c);
      t.anisotropy = 4;
      t.encoding = data ? T.LinearEncoding : T.sRGBEncoding;
      return t;
    };
    const std = (color, extra) => new T.MeshStandardMaterial(Object.assign({ color: C(color), roughness: 0.6, metalness: 0 }, extra));
    const add = (parent, geo, mat, x = 0, y = 0, z = 0, cast = true) => {
      const m = new T.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = cast; m.receiveShadow = true;
      parent.add(m);
      return m;
    };

    /* a soft photo studio for the glossy paper, satin and brass to reflect */
    (function () {
      const room = new T.Scene();
      const sky = tex(cv(16, 256, (g, w, h) => {
        const l = g.createLinearGradient(0, 0, 0, h);
        l.addColorStop(0, '#d9cbe6'); l.addColorStop(0.5, '#8a5a8e'); l.addColorStop(1, '#4a2450');
        g.fillStyle = l; g.fillRect(0, 0, w, h);
      }));
      room.add(new T.Mesh(new T.SphereGeometry(30, 32, 16), new T.MeshBasicMaterial({ map: sky, side: T.BackSide })));
      const softbox = (w, h, color, power, x, y, z) => {
        const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: C(color).multiplyScalar(power), side: T.DoubleSide }));
        m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
      };
      softbox(12, 8, 0xfff4ea, 3.2, 7, 11, 9);
      softbox(3, 16, 0xffffff, 2.4, -13, 4, 6);
      softbox(10, 4, 0xff9ac8, 2.0, -6, 6, -12);
      softbox(2, 9, 0xffd9a0, 2.6, 13, 2, -4);
      const pm = new T.PMREMGenerator(renderer);
      scene.environment = pm.fromScene(room, 0.03).texture;
      pm.dispose();
    })();

    /* rounded shapes: a tube swept around a rounded square, and its flat cap */
    function sweep(w, profile, radius) {
      const pts = [], N = 8, A = w / 2;
      const rings = profile.map(([inset, y]) => {
        const a = A - inset, r = Math.max(radius - inset, 0.006), s = a - r, out = [];
        for (let k = 0; k < 4; k++) {
          const turn = k * Math.PI / 2, c = Math.cos(turn), n = Math.sin(turn);
          const put = (x, z) => out.push([x * c + z * n, y, z * c - x * n]);
          for (let i = 0; i <= 6; i++) put(-s + (2 * s * i) / 6, a);
          for (let i = 1; i < N; i++) { const q = (i / N) * Math.PI / 2; put(s + r * Math.sin(q), s + r * Math.cos(q)); }
        }
        out.push(out[0].slice());
        return out;
      });
      // how far round each point is, so one face of paper covers one side
      const len = [0];
      for (let i = 1; i < rings[0].length; i++) {
        const p = rings[0][i - 1], q = rings[0][i];
        len.push(len[i - 1] + Math.hypot(q[0] - p[0], q[2] - p[2]));
      }
      const total = len[len.length - 1], ys = profile.map((p) => p[1]), lo = Math.min(...ys), hi = Math.max(...ys);
      const uv = [], idx = [], n = rings[0].length;
      rings.forEach((ring) => ring.forEach((p, i) => {
        pts.push(p[0], p[1], p[2]);
        uv.push((len[i] / total) * 4, hi - lo > 1 ? (p[1] - lo) / (hi - lo) : 0.1175 + (p[1] - lo) / 1.55);
      }));
      for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < n - 1; i++) {
        const a = j * n + i, b = a + 1, c = a + n, d = c + 1;
        idx.push(a, b, c, b, d, c);
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }
    function cap(w, r) {
      const a = w / 2, s = new T.Shape();
      s.moveTo(-a + r, -a);
      s.lineTo(a - r, -a); s.absarc(a - r, -a + r, r, -Math.PI / 2, 0, false);
      s.lineTo(a, a - r); s.absarc(a - r, a - r, r, 0, Math.PI / 2, false);
      s.lineTo(-a + r, a); s.absarc(-a + r, a - r, r, Math.PI / 2, Math.PI, false);
      s.lineTo(-a, -a + r); s.absarc(-a + r, -a + r, r, Math.PI, Math.PI * 1.5, false);
      const g = new T.ShapeGeometry(s, 8);
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / w + 0.5, uv.getY(i) / w + 0.5);
      g.rotateX(-Math.PI / 2);
      return g;
    }
    function rbox(w, h, d, r) {
      const seg = (s) => Math.max(2, Math.min(24, Math.round(s / r)));
      const g = new T.BoxGeometry(w, h, d, seg(w), seg(h), seg(d));
      const p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), c = new T.Vector3();
      const k = new T.Vector3(w / 2 - r, h / 2 - r, d / 2 - r);
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        c.copy(v).clamp(k.clone().negate(), k);
        v.sub(c).normalize();
        n.setXYZ(i, v.x, v.y, v.z);
        c.addScaledVector(v, r);
        p.setXYZ(i, c.x, c.y, c.z);
      }
      return g;
    }

    /* a real strip of ribbon that follows a curve, cupped across and pinched at the knot */
    function ribbon(points, width, { side = [0, 0, 1], twist = 0, wide = () => 1, cup = 0.05, notch = 0 } = {}) {
      const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
      const R = 48, A = 8, pos = [], uv = [], idx = [];
      for (let i = 0; i <= R; i++) for (let j = 0; j <= A; j++) {
        const a = j / A - 0.5;
        const t = (i / R) * (1 - notch * (1 - Math.abs(a) * 2));
        const P = curve.getPointAt(t), F = curve.getTangentAt(t);
        const S = new T.Vector3(...side).applyAxisAngle(F, twist * Math.sin(t * Math.PI));
        S.addScaledVector(F, -S.dot(F)).normalize();
        const N = new T.Vector3().crossVectors(F, S).normalize();
        P.addScaledVector(S, a * width * wide(t)).addScaledVector(N, cup * (4 * a * a - 0.5) * wide(t));
        pos.push(P.x, P.y, P.z);
        uv.push(j / A, t * 3);
      }
      for (let i = 0; i < R; i++) for (let j = 0; j < A; j++) {
        const a = i * (A + 1) + j, b = a + 1, c = a + A + 1, d = c + 1;
        idx.push(a, b, c, b, d, c);
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }

    const weave = tex(cv(128, 8, (g, w, h) => {
      for (let x = 0; x < w; x++) { const v = 128 + (x % 4 < 2 ? 14 : -14) + (x < 7 || x > w - 8 ? 70 : 0); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 0, 1, h); }
    }), true);
    const satin = std(0xfff8f2, { roughness: 0.27, metalness: 0.12, envMapIntensity: 1.05, side: T.DoubleSide, bumpMap: weave, bumpScale: 0.006, emissive: C(0x7d6470) });

    function makeBow() {
      const bow = new T.Group();
      const pinch = (t) => 0.3 + 0.7 * Math.pow(Math.sin(Math.PI * t), 0.55);
      const loops = [[-1, false], [1, false], [-1, true], [1, true]].map(([d, back]) => {
        const g = new T.Group();
        const k = back ? 0.82 : 1;
        const pts = [[0, 0.03, 0], [0.16, 0.32, 0.01], [0.5, 0.54, 0.02], [0.84, 0.42, 0.02], [0.82, 0.14, 0.02], [0.45, 0.04, 0.01], [0.04, 0.01, 0]];
        // q: how far the loop has been drawn through the knot (it gets shorter, but the satin stays wide)
        const shape = (q) => ribbon(pts.map(([x, y, z]) => [d * x * k * (1 - 0.86 * q), y * k * (1 - 0.84 * q) + 0.02 * q, z]), 0.46 * k * (1 - 0.6 * q), { twist: -d * 0.55, wide: pinch, cup: 0.07 });
        const m = add(g, shape(0), satin), first = m.geometry;
        g.userData.pull = (q) => { if (m.geometry !== first) m.geometry.dispose(); m.geometry = q ? shape(q) : first; };
        g.rotation.set(back ? -0.25 : 0.3, back ? d * 0.8 : -d * 0.42, d * (back ? -0.42 : -0.06));
        bow.add(g);
        return g;
      });
      const knot = new T.Group();
      add(knot, new T.SphereGeometry(0.15, 24, 18), satin).scale.set(1.05, 0.8, 1);
      add(knot, new T.TorusGeometry(0.13, 0.055, 12, 32), satin, 0, 0.01, 0).rotation.y = Math.PI / 2;
      knot.position.y = 0.09;
      bow.add(knot);
      const tails = [-1, 1].map((d) => {
        const g = new T.Group();
        const pts = [[d * 0.03, 0.04, 0.03], [d * 0.26, 0.12, 0.45], [d * 0.46, 0.05, 0.9], [d * 0.56, 0.0, 1.14], [d * 0.6, -0.22, 1.2], [d * 0.72, -0.62, 1.17]];
        add(g, ribbon(pts, 0.3, { side: [1, 0, -d * 0.45], twist: d * 0.35, wide: (t) => 0.55 + 0.45 * Math.min(1, t * 2.5), cup: 0.04, notch: 0.09 }), satin);
        bow.add(g);
        return g;
      });
      return { bow, loops, knot, tails };
    }

    /* the big gift's bow: fat soft loops, like little pillows */
    function makePuffBow() {
      const mat = new T.MeshStandardMaterial({ color: C(0xec3f7d), roughness: 0.24, metalness: 0.08, envMapIntensity: 0.9, emissive: C(0x3a0618), side: T.DoubleSide });
      const shine = new T.MeshStandardMaterial({ color: C(0xf2c472), roughness: 0.3, metalness: 0.85, emissive: C(0x2a1a06) });
      const puff = (points, fat, flat) => {
        const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
        const S = 48, A = 18, pos = [], idx = [], side = new T.Vector3(0, 0, 1);
        for (let i = 0; i <= S; i++) {
          const t = i / S, P = curve.getPointAt(t), F = curve.getTangentAt(t);
          const X = side.clone().addScaledVector(F, -side.dot(F)).normalize(), Y = new T.Vector3().crossVectors(F, X).normalize(), r = fat(t);
          for (let j = 0; j <= A; j++) { const a = (j / A) * Math.PI * 2, v = P.clone().addScaledVector(X, Math.cos(a) * r * flat).addScaledVector(Y, Math.sin(a) * r); pos.push(v.x, v.y, v.z); }
        }
        for (let i = 0; i < S; i++) for (let j = 0; j < A; j++) { const a = i * (A + 1) + j, b = a + 1, c = a + A + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
        return g;
      };
      const bow = new T.Group();
      const loops = [-1, 1].map((d) => {
        const g = new T.Group();
        const pts = [[0, 0.1, 0], [0.22, 0.36, 0], [0.55, 0.52, 0], [0.8, 0.38, 0], [0.76, 0.12, 0], [0.45, 0.04, 0], [0.04, 0.08, 0]];
        // q: how far the loop has been drawn through the knot
        const shape = (q) => puff(pts.map(([x, y, z]) => [d * x * (1 - 0.86 * q), y * (1 - 0.84 * q) + 0.04 * q, z]), (t) => (0.045 + 0.085 * Math.sqrt(Math.max(0, Math.sin(Math.PI * t)))) * (1 - 0.45 * q), 1.9);
        const m = add(g, shape(0), mat), first = m.geometry;
        g.userData.pull = (q) => { if (m.geometry !== first) m.geometry.dispose(); m.geometry = q ? shape(q) : first; };
        g.rotation.y = -d * 0.2;
        bow.add(g);
        return g;
      });
      const knot = new T.Group();
      add(knot, new T.SphereGeometry(0.19, 32, 24), mat, 0, 0, 0).scale.set(1, 0.92, 1);
      const hs2 = new T.Shape(); hs2.moveTo(0, -0.085); hs2.bezierCurveTo(-0.14, 0.01, -0.09, 0.12, 0, 0.045); hs2.bezierCurveTo(0.09, 0.12, 0.14, 0.01, 0, -0.085);
      add(knot, new T.ExtrudeGeometry(hs2, { depth: 0.03, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.02, bevelSegments: 3, curveSegments: 16 }), shine, 0, 0, 0.18);
      knot.position.set(0, 0.15, 0.02);
      bow.add(knot);
      const tails = [-1, 1].map((d) => {
        const g = new T.Group();
        add(g, puff([[0.03, 0.08, 0.05], [0.3, 0.14, 0.45], [0.52, 0.07, 0.85], [0.66, 0.03, 1.08]].map(([x, y, z]) => [d * x, y, z]), (t) => 0.008 + 0.055 * Math.sin(Math.PI * Math.min(1, t * 0.98)), 2.2), mat);
        bow.add(g);
        return g;
      });
      return { bow, loops, knot, tails };
    }

    /* a strip of satin that can bend and fly: draw() is called with a new path every frame */
    const silk = satin.clone(); silk.emissive = C(0x9c7f8c);
    function flying(parent, n, notch = 0) {
      const A = 4, pos = new Float32Array((n + 1) * (A + 1) * 3), uv = [], idx = [];
      for (let i = 0; i <= n; i++) for (let j = 0; j <= A; j++) uv.push(j / A, (i / n) * 3);
      for (let i = 0; i < n; i++) for (let j = 0; j < A; j++) { const a = i * (A + 1) + j, c = a + A + 1; idx.push(a, a + 1, c, a + 1, c + 1, c); }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(pos, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      const m = add(parent, g, silk); m.frustumCulled = false; m.visible = false;
      const P = Array.from({ length: n + 1 }, () => new T.Vector3()), F = new T.Vector3(), S = new T.Vector3(), N = new T.Vector3();
      m.userData.draw = (path, side, wide) => {
        for (let i = 0; i <= n; i++) path(i / n, P[i], i);
        for (let i = 0; i <= n; i++) {
          F.subVectors(P[Math.min(n, i + 1)], P[Math.max(0, i - 1)]).normalize();
          S.copy(side); S.addScaledVector(F, -S.dot(F)).normalize(); N.crossVectors(F, S);
          const w = wide(i / n);
          for (let j = 0; j <= A; j++) {
            const a = j / A - 0.5, o = (i * (A + 1) + j) * 3, tip = i === n ? -notch * (1 - Math.abs(a) * 2) : 0, c = 0.05 * (4 * a * a - 0.5) * w * 3;
            pos[o] = P[i].x + S.x * a * w + N.x * c + F.x * tip; pos[o + 1] = P[i].y + S.y * a * w + N.y * c + F.y * tip; pos[o + 2] = P[i].z + S.z * a * w + N.z * c + F.z * tip;
          }
        }
        g.attributes.position.needsUpdate = true; g.computeVertexNormals();
      };
      return m;
    }

    /* glossy wrapping paper with stars pressed into it */
    function starPath(g, x, y, r, turn) {
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = turn + (i * Math.PI) / 5 - Math.PI / 2, d = i % 2 ? r * 0.5 : r;
        g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + Math.sin(a) * d);
      }
      g.closePath();
    }
    function heartPath(g, x, y, k, turn) {
      g.save(); g.translate(x, y); g.rotate(turn); g.scale(k, k);
      g.beginPath(); g.moveTo(0, 20);
      g.bezierCurveTo(-34, -2, -18, -30, 0, -10);
      g.bezierCurveTo(18, -30, 34, -2, 0, 20);
      g.restore();
    }
    // a small repeating print: hearts, gold dots and a tiny star here and there
    const stars = (g, heart, dot) => {
      for (let row = 0; row < 6; row++) for (let col = 0; col < 7; col++) {
        const step = 1024 / 6, x = col * step + (row % 2) * step / 2 - 20, y = row * 142 + 46;
        const kind = (row + col) % 3;   // small heart, small star, gold dot
        if (kind === 0) { heartPath(g, x, y, 1.75, ((col % 3) - 1) * 0.24); g.fillStyle = heart; g.fill(); }
        else if (kind === 1) { starPath(g, x, y, 34, (col % 6) * 0.35); g.fillStyle = heart; g.fill(); }
        else { g.fillStyle = dot; g.beginPath(); g.arc(x, y, 17, 0, 7); g.fill(); }
      }
    };
    const paper = (light, dark) => {
      const map = tex(cv(1024, 800, (g, w, h) => {
        const l = g.createLinearGradient(0, 0, 0, h);
        l.addColorStop(0, light); l.addColorStop(1, dark);
        g.fillStyle = l; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 2600; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(80,0,40,.06)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
        g.shadowColor = 'rgba(90,0,45,.35)'; g.shadowBlur = 10; g.shadowOffsetY = 5;
        stars(g, '#fffafc', '#ffd36e');
      }));
      const bump = tex(cv(1024, 800, (g, w, h) => {
        g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
        g.filter = 'blur(3px)';
        stars(g, '#fff', '#fff');
      }), true);
      for (const t of [map, bump]) t.wrapS = T.RepeatWrapping;
      return new T.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 0.012, roughness: 0.24, metalness: 0.08, envMapIntensity: 0.9, emissive: new T.Color(0xffffff), emissiveMap: map, emissiveIntensity: 0.1 });
    };

    /* soft shadow where something sits on the snow */
    const blot = tex(cv(128, 128, (g) => {
      g.shadowColor = 'rgba(70,10,60,.9)'; g.shadowBlur = 22; g.shadowOffsetX = 200;
      g.fillStyle = '#000'; g.fillRect(-172, 28, 72, 72);
    }));
    const ground = (parent, size, x, z, strength = 0.55) => {
      const m = new T.Mesh(new T.PlaneGeometry(size, size), new T.MeshBasicMaterial({ map: blot, transparent: true, opacity: strength, depthWrite: false, toneMapped: false }));
      m.rotation.x = -Math.PI / 2; m.position.set(x, 0.008, z); parent.add(m);
      return m;
    };

    /* ---- flower pictures ---- */
    const flowerTex = Array.from({ length: 9 }, (_, k) => tex(cv(256, 256, (g) => g.drawImage(sheet, (k % 3) * 360, Math.floor(k / 3) * 360, 360, 360, 0, 0, 256, 256))));
    const flower = (k, size, opts) => {
      const s = new T.Sprite(new T.SpriteMaterial(Object.assign({ map: flowerTex[k], alphaTest: 0.35, transparent: true, toneMapped: false }, opts)));
      s.scale.set(size, size, 1);
      return s;
    };
    const dot = tex(cv(64, 64, (g) => {
      const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.4, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    }));

    /* ---- floating island ---- */
    const grain = tex(cv(256, 256, (g, w, h) => {
      g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2200; i++) { const v = Math.random() < 0.5 ? 60 : 200; g.fillStyle = `rgba(${v},${v},${v},.35)`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, rand(1, 4), 0, 7); g.fill(); }
    }), true);
    grain.wrapS = grain.wrapT = T.RepeatWrapping; grain.repeat.set(8, 2);
    const WIDE = 1.09;                  // how much wider the round island is
    const isle = new T.Group(); isle.scale.set(WIDE, 1, WIDE); world.add(isle);
    const snowMat = std(0xfff3ea, { roughness: 1, bumpMap: grain, bumpScale: 0.012, envMapIntensity: 0.18, emissive: C(0x6a5450) });
    const prof = (pts) => pts.map(([x, y]) => new T.Vector2(x, y));
    add(isle, new T.LatheGeometry(prof([[0, -0.42], [2.85, -0.42], [3.05, -0.34], [3.1, -0.2], [3.02, -0.06], [2.82, 0], [2, 0.012], [1, 0.006], [0, 0]]), 96), snowMat, 0, 0, 0, false);
    add(isle, new T.LatheGeometry(prof([[0, -2.0], [0.7, -1.75], [1.7, -1.2], [2.55, -0.75], [2.86, -0.4]]), 56), std(0x8d3a70, { roughness: 0.8, bumpMap: grain, bumpScale: 0.06, envMapIntensity: 0.5, emissive: C(0x9c4a80) }), 0, 0, 0, false);
    // cotton-like puffs around the edge and soft little mounds on top
    const ball = new T.SphereGeometry(1, 20, 14);
    const fluff = (x, y, z, sx, sy) => { const m = add(isle, ball, snowMat, x, y, z, false); m.scale.set(sx, sy, sx); return m; };
    for (let i = 0; i < 50; i++) {
      const a = (i / 50) * Math.PI * 2 + rand(-0.03, 0.03), k = rand(0.19, 0.27);
      fluff(Math.cos(a) * 2.82, -0.19 + rand(-0.04, 0.04), Math.sin(a) * 2.82, k, k * 0.92);
      if (i % 2) fluff(Math.cos(a) * 2.66, -0.34, Math.sin(a) * 2.66, k * 0.8, k * 0.8);
    }
    for (let i = 0; i < 34; i++) {
      const a = rand(0, 6.29), rr = rand(1.5, 2.6), k = rand(0.22, 0.46);
      fluff(Math.cos(a) * rr, -0.035, Math.sin(a) * rr, k, k * 0.26);
    }
    const fuzz = tex(cv(64, 64, (g) => {
      const f = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      f.addColorStop(0, 'rgba(255,248,242,.85)'); f.addColorStop(0.55, 'rgba(255,244,238,.45)'); f.addColorStop(1, 'rgba(255,240,235,0)');
      g.fillStyle = f; g.fillRect(0, 0, 64, 64);
    }));
    for (let i = 0; i < 40; i++) { // a soft haze so the edge has no hard line
      const a = (i / 40) * Math.PI * 2;
      const f = new T.Sprite(new T.SpriteMaterial({ map: fuzz, transparent: true, opacity: 0.45, depthWrite: false, toneMapped: false }));
      f.position.set(Math.cos(a) * 2.92 * WIDE, -0.2, Math.sin(a) * 2.92 * WIDE);
      f.scale.set(0.66, 0.6, 1);
      world.add(f);
    }

    // string lights around the edge
    const bulbs = [];
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const y = 0.03 - Math.abs(Math.sin(a * 6)) * 0.08;
      const b = add(world, new T.SphereGeometry(0.052, 10, 8), new T.MeshBasicMaterial({ color: C(0xffc04d), toneMapped: false }), Math.cos(a) * 3.1 * WIDE, y, Math.sin(a) * 3.1 * WIDE, false);
      const halo = new T.Sprite(new T.SpriteMaterial({ map: dot, color: C(0xffb64d), transparent: true, opacity: 0.55, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }));
      halo.scale.set(0.2, 0.2, 1);
      b.add(halo);
      bulbs.push(halo);
    }

    // garden around the gift: leaves under, blooms on top
    const clumps = [[0.86, 2.62], [1.18, 2.55], [1.5, 2.6], [2.05, 2.5], [2.6, 2.45], [3.35, 2.4], [5.95, 2.45], [6.2, 2.0]];
    const frontFlowers = [];
    clumps.forEach(([a, r], i) => {
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      const leaf = flower(5 + (i % 2), 0.82);
      leaf.position.set(x + 0.2, 0.16, z - 0.05);
      const big = flower([0, 1, 2, 3, 4][i % 5], rand(0.66, 0.84));
      big.position.set(x, 0.3, z);
      const small = flower([3, 4, 0, 1, 2][i % 5], rand(0.4, 0.52));
      small.position.set(x - 0.36, 0.2, z + 0.12);
      world.add(leaf, big, small);
      if (z > 1) frontFlowers.push(leaf, big, small);
      ground(world, 0.95, x, z, 0.3);
    });

    // two tiny presents beside the big one
    const little = (x, z, s, mat, ry) => {
      const g = new T.Group();
      add(g, rbox(s, s * 0.8, s, s * 0.07), mat, 0, s * 0.4, 0);
      add(g, rbox(s * 1.02, s * 0.815, s * 0.17, s * 0.02), satin, 0, s * 0.4, 0);
      add(g, rbox(s * 0.17, s * 0.815, s * 1.02, s * 0.02), satin, 0, s * 0.4, 0);
      const b = makeBow();
      b.tails.forEach((t) => { t.visible = false; });
      b.bow.scale.setScalar(s * 0.45);
      b.bow.position.y = s * 0.8;
      g.add(b.bow);
      g.position.set(x, 0, z); g.rotation.y = ry;
      world.add(g);
      ground(world, s * 1.9, x, z, 0.5);
      return g;
    };
    little(-2.3, 0.85, 0.46, paper('#ffd0e0', '#f7a9c4'), 0.5);
    frontFlowers.push(little(-1.85, 1.45, 0.3, paper('#d63a72', '#a8174f'), -0.3));   // steps aside for Teddy with the flowers

    /* ---- the clock: 11:57 now, midnight when she opens it ---- */
    const faceCanvas = cv(256, 256, () => {});
    const faceTex = tex(faceCanvas);
    function drawClock(min) {
      const g = faceCanvas.getContext('2d');
      g.clearRect(0, 0, 256, 256);
      const paperFace = g.createRadialGradient(128, 110, 10, 128, 128, 128);
      paperFace.addColorStop(0, '#fffdf8'); paperFace.addColorStop(1, '#f1e3d2');
      g.fillStyle = paperFace; g.beginPath(); g.arc(128, 128, 127, 0, 7); g.fill();
      g.strokeStyle = '#5a1230';
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * Math.PI * 2, r = i % 5 ? 112 : 104;
        g.lineWidth = i % 5 ? 1.5 : 4;
        g.beginPath(); g.moveTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); g.lineTo(128 + Math.cos(a) * 119, 128 + Math.sin(a) * 119); g.stroke();
      }
      g.fillStyle = '#7a1038';
      g.font = '400 32px "Yeseva One", Georgia, serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('12', 128, 46); g.fillText('3', 209, 130); g.fillText('6', 128, 211); g.fillText('9', 47, 130);
      const hand = (turn, len, w, color) => {
        const a = turn * Math.PI * 2 - Math.PI / 2;
        g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 4; g.shadowOffsetY = 4;
        g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round';
        g.beginPath(); g.moveTo(128 - Math.cos(a) * 14, 128 - Math.sin(a) * 14); g.lineTo(128 + Math.cos(a) * len, 128 + Math.sin(a) * len); g.stroke();
        g.restore();
      };
      hand((min / 60) / 12, 56, 11, '#3d0a20');
      hand((((min % 60) + 60) % 60) / 60, 88, 6, '#b3164f');
      g.fillStyle = '#c9954a'; g.beginPath(); g.arc(128, 128, 10, 0, 7); g.fill();
      faceTex.needsUpdate = true;
    }
    const brass = std(0xe2b366, { metalness: 0.95, roughness: 0.24, envMapIntensity: 1.3, emissive: C(0x1c1206) });
    // a small, chubby clock tower, a bit like Big Ben but pink
    const clock = new T.Group();
    const brick = std(0xf9a8c6, { roughness: 0.6, emissive: C(0x431527) });
    const trim = std(0xfff0f5, { roughness: 0.55, emissive: C(0x523440) });
    const roofPink = std(0xe0447c, { roughness: 0.4, metalness: 0.1, emissive: C(0x2c0716) });
    const lit = new T.MeshBasicMaterial({ color: C(0xffdf9a), toneMapped: false });
    add(clock, rbox(0.98, 0.16, 0.9, 0.07), trim, 0, 0.08, 0);
    add(clock, rbox(0.76, 1.3, 0.7, 0.12), brick, 0, 0.8, 0);
    for (const x of [-0.31, 0.31]) add(clock, rbox(0.09, 1.24, 0.09, 0.04), trim, x, 0.8, 0.33);
    const arch = (x, y, w, h, z) => { // a little arched window with the light on
      add(clock, new T.PlaneGeometry(w, h), lit, x, y, z, false);
      add(clock, new T.CircleGeometry(w / 2, 20, 0, Math.PI), lit, x, y + h / 2, z, false);
      add(clock, new T.TorusGeometry(w / 2 + 0.012, 0.018, 8, 20, Math.PI), trim, x, y + h / 2, z + 0.004, false);
      add(clock, rbox(w + 0.07, 0.04, 0.05, 0.018), trim, x, y - h / 2, z + 0.006, false);
    };
    for (const x of [-0.12, 0.12]) { arch(x, 0.98, 0.13, 0.2, 0.353); arch(x, 0.62, 0.13, 0.14, 0.353); }
    add(clock, new T.CircleGeometry(0.13, 24, 0, Math.PI), roofPink, 0, 0.3, 0.354, false);
    add(clock, new T.PlaneGeometry(0.26, 0.14), roofPink, 0, 0.23, 0.354, false);
    add(clock, rbox(0.9, 0.12, 0.84, 0.055), trim, 0, 1.5, 0);
    add(clock, rbox(0.88, 0.86, 0.82, 0.13), brick, 0, 1.97, 0);
    add(clock, new T.CircleGeometry(0.355, 48), std(0xffffff, { map: faceTex, roughness: 0.55, emissive: C(0xffffff), emissiveMap: faceTex, emissiveIntensity: 0.3 }), 0, 1.97, 0.417, false);
    add(clock, new T.TorusGeometry(0.37, 0.045, 14, 64), brass, 0, 1.97, 0.418);
    add(clock, rbox(1.0, 0.13, 0.94, 0.06), trim, 0, 2.45, 0);
    for (const x of [-0.41, 0.41]) for (const z of [-0.38, 0.38]) {
      add(clock, new T.ConeGeometry(0.085, 0.34, 16), roofPink, x, 2.68, z);
      add(clock, new T.SphereGeometry(0.038, 12, 10), brass, x, 2.87, z);
    }
    const roof = add(clock, new T.ConeGeometry(0.58, 0.82, 4), roofPink, 0, 2.92, 0);
    roof.rotation.y = Math.PI / 4;
    const cap2 = add(clock, new T.SphereGeometry(0.13, 20, 14), snowMat, 0, 3.27, 0);
    cap2.scale.set(1, 0.7, 1);
    add(clock, new T.CylinderGeometry(0.018, 0.018, 0.22, 8), brass, 0, 3.42, 0);
    add(clock, new T.SphereGeometry(0.065, 16, 12), brass, 0, 3.55, 0);
    const tick = new T.Group();           // a little gold hand that ticks every second
    tick.position.set(0, 1.97, 0.437);
    add(tick, rbox(0.022, 0.3, 0.014, 0.006), brass, 0, 0.1, 0, false);
    add(tick, new T.SphereGeometry(0.03, 12, 10), brass, 0, 0, 0, false);
    clock.add(tick);
    clock.position.set(-2.2, 0, -0.75);
    clock.rotation.y = 0.3;
    clock.scale.setScalar(0.88);
    world.add(clock);
    ground(world, 1.8, -2.2, -0.75, 0.5);
    let minute = -3;
    drawClock(minute);

    /* ---- a pink tree, a snowman and a lamp post, all our own ---- */
    const glossy = (color, extra) => std(color, Object.assign({ roughness: 0.3, metalness: 0.15 }, extra));
    const puffBall = new T.SphereGeometry(1, 24, 18);
    const blobAt = (parent, mat, r, x, y, z, sy = 1) => { const m = add(parent, puffBall, mat, x, y, z); m.scale.set(r, r * sy, r); return m; };

    const tree = new T.Group();
    add(tree, new T.CylinderGeometry(0.14, 0.18, 0.4, 16), std(0x9a5a48, { roughness: 0.9 }), 0, 0.2, 0);
    const tiers = [[0.86, 0.92, 0.78, 0xf27aa8], [0.68, 0.8, 1.28, 0xf78cb4], [0.48, 0.66, 1.74, 0xfd9fc2]];
    tiers.forEach(([r, h, y, color], k) => {
      const leaves = std(color, { roughness: 0.75, emissive: C(0x3a0c22) });
      add(tree, new T.ConeGeometry(r, h, 36), leaves, 0, y, 0);
      const n = 13 - k * 2;
      for (let i = 0; i < n; i++) { // a soft scalloped hem with a little snow on it
        const a = (i / n) * Math.PI * 2 + k;
        blobAt(tree, leaves, r * 0.2, Math.cos(a) * r * 0.86, y - h / 2 + 0.03, Math.sin(a) * r * 0.86, 0.75);
        if (i % 2) blobAt(tree, snowMat, r * 0.13, Math.cos(a) * r * 0.9, y - h / 2 + 0.14, Math.sin(a) * r * 0.9, 0.55);
      }
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + k * 0.7 + 0.4, at = 0.55 + (i % 2) * 0.18;
        blobAt(tree, glossy([0xfff2d8, 0xffc95c, 0xd92f6c][(i + k) % 3], { emissive: C(0x2a1808) }), 0.07, Math.cos(a) * r * at * 1.04, y + h / 2 - h * at, Math.sin(a) * r * at * 1.04);
      }
    });
    const star = new T.Shape();
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, d = i % 2 ? 0.1 : 0.23; star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d); }
    const treeStar = add(tree, new T.ExtrudeGeometry(star, { depth: 0.05, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.025, bevelSegments: 3 }), glossy(0xffd36e, { emissive: C(0x8a5a10) }), 0, 2.24, -0.025);
    tree.position.set(1.72, 0, -2.0);
    tree.scale.setScalar(1.08);
    world.add(tree);
    ground(world, 2.3, 1.72, -2.0, 0.45);

    const snowman = new T.Group();
    const coal = std(0x3a1526, { roughness: 0.35 }), blush = std(0xff8fb3, { roughness: 0.8, emissive: C(0x70203c) });
    const wool = std(0xf0588e, { roughness: 0.85, bumpMap: grain, bumpScale: 0.02, emissive: C(0x33081a) });
    blobAt(snowman, snowMat, 0.4, 0, 0.36, 0, 0.94);
    blobAt(snowman, snowMat, 0.3, 0, 0.9, 0);
    for (const x of [-0.11, 0.11]) { blobAt(snowman, coal, 0.04, x, 0.97, 0.27); blobAt(snowman, blush, 0.055, x * 1.7, 0.87, 0.245, 0.65); }
    const nose = add(snowman, new T.ConeGeometry(0.045, 0.2, 14), std(0xff9a3d, { roughness: 0.6, emissive: C(0x401800) }), 0, 0.9, 0.36);
    nose.rotation.x = Math.PI / 2;
    for (let i = -2; i <= 2; i++) blobAt(snowman, coal, 0.016, i * 0.042, 0.815 + i * i * 0.009, 0.285);
    const scarf = add(snowman, new T.TorusGeometry(0.23, 0.07, 14, 40), wool, 0, 0.66, 0);
    scarf.rotation.x = Math.PI / 2;
    const tail = add(snowman, rbox(0.13, 0.34, 0.06, 0.028), wool, 0.14, 0.5, 0.31);
    tail.rotation.set(-0.25, 0, 0.18);
    for (const y of [0.45, 0.28]) blobAt(snowman, coal, 0.035, -0.04, y, 0.385);
    add(snowman, new T.SphereGeometry(0.24, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), wool, 0, 1.11, 0);
    const brim = add(snowman, new T.TorusGeometry(0.235, 0.045, 12, 40), std(0xfff0f5, { roughness: 0.9, emissive: C(0x50303c) }), 0, 1.12, 0);
    brim.rotation.x = Math.PI / 2;
    blobAt(snowman, snowMat, 0.09, 0, 1.38, 0);
    // his head tilts and his arms wave, so each gets its own joint
    const head = new T.Group(); head.position.y = 0.72;
    snowman.children.filter((m) => m.position.y > 0.78).forEach((m) => { head.add(m); m.position.y -= 0.72; });
    snowman.add(head);
    const arms = [-1, 1].map((d) => {
      const joint = new T.Group(); joint.position.set(d * 0.25, 0.58, 0);
      const arm = add(joint, new T.CylinderGeometry(0.022, 0.028, 0.42, 8), std(0x7a4a3a, { roughness: 0.9 }), d * 0.18, 0.1, 0);
      arm.rotation.z = -d * 1.05;
      blobAt(joint, wool, 0.078, d * 0.38, 0.215, 0.01, 1.1);   // a pink mitten
      blobAt(joint, wool, 0.035, d * 0.335, 0.275, 0.02);
      snowman.add(joint);
      return joint;
    });
    snowman.position.set(2.5, 0, 0.35);
    snowman.rotation.y = -0.42;
    snowman.scale.setScalar(0.98);
    world.add(snowman);
    ground(world, 1.4, 2.28, 1.0, 0.45);

    const lamp = new T.Group();
    const rosegold = std(0xe79a93, { roughness: 0.28, metalness: 0.85, envMapIntensity: 1.2, emissive: C(0x240c0c) });
    add(lamp, new T.LatheGeometry(prof([[0, 0], [0.26, 0], [0.27, 0.07], [0.17, 0.12], [0.11, 0.3], [0.065, 0.42], [0.05, 2.05], [0.085, 2.1], [0.045, 2.18], [0.045, 2.24]]), 32), rosegold);
    add(lamp, new T.CylinderGeometry(0.21, 0.13, 0.1, 6), rosegold, 0, 2.27, 0);
    add(lamp, new T.CylinderGeometry(0.19, 0.14, 0.38, 6), new T.MeshBasicMaterial({ color: C(0xffe2a8), toneMapped: false }), 0, 2.51, 0, false);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const rod = add(lamp, new T.CylinderGeometry(0.014, 0.014, 0.4, 6), rosegold, Math.sin(a) * 0.166, 2.51, Math.cos(a) * 0.166);
      rod.rotation.set(Math.cos(a) * 0.13, 0, -Math.sin(a) * 0.13);
    }
    add(lamp, new T.ConeGeometry(0.28, 0.24, 6), rosegold, 0, 2.82, 0);
    blobAt(lamp, snowMat, 0.17, 0, 2.9, 0, 0.5);
    blobAt(lamp, rosegold, 0.055, 0, 3.0, 0);
    for (const d of [-1, 1]) {
      const loop = add(lamp, new T.TorusGeometry(0.1, 0.038, 10, 24), wool, d * 0.11, 1.86, 0.07);
      loop.rotation.z = d * 0.45; loop.scale.y = 0.7;
      const end = add(lamp, rbox(0.06, 0.26, 0.025, 0.012), wool, d * 0.07, 1.7, 0.08);
      end.rotation.z = d * 0.35;
    }
    blobAt(lamp, wool, 0.055, 0, 1.86, 0.08);
    const lampGlow = new T.Sprite(new T.SpriteMaterial({ map: dot, color: C(0xffc46a), transparent: true, opacity: 0.6, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }));
    lampGlow.position.set(0, 2.52, 0.12); lampGlow.scale.set(1.5, 1.5, 1);
    lamp.add(lampGlow);
    const lampLight = new T.PointLight(lin(0xffc070), 0.55, 3.6);
    lampLight.position.set(0, 2.45, 0.3);
    lamp.add(lampLight);
    lamp.position.set(2.6, 0, -0.35);
    world.add(lamp);
    ground(world, 1.1, 2.6, -0.35, 0.45);

    /* ---- the gift ---- */
    const hearted = (top, bottom) => {
      const t = tex(cv(512, 512, (g, w, h) => {
        const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, top); l.addColorStop(1, bottom);
        g.fillStyle = l; g.fillRect(0, 0, w, h);
        const heart = (x, y, k) => { g.save(); g.translate(x, y); g.scale(k, k); g.beginPath(); g.moveTo(0, 9); g.bezierCurveTo(-14, -1, -9, -13, 0, -5); g.bezierCurveTo(9, -13, 14, -1, 0, 9); g.fill(); g.restore(); };
        g.fillStyle = 'rgba(255,255,255,.85)';
        for (let y = 0; y < 5; y++) for (let x = 0; x < 4; x++) heart(x * 128 + (y % 2 ? 96 : 32), y * 90 + 50, 1.45);
        g.fillStyle = 'rgba(255,214,130,.95)';
        for (let y = 0; y < 5; y++) for (let x = 0; x < 4; x++) { g.beginPath(); g.arc(x * 128 + (y % 2 ? 32 : 96), y * 90 + 50, 6, 0, 7); g.fill(); }
      }));
      t.wrapS = T.RepeatWrapping;
      return new T.MeshStandardMaterial({ map: t, roughness: 0.48, metalness: 0, envMapIntensity: 0.55, emissive: C(0x2a0b17) });
    };
    const wrap = hearted('#ffa9c8', '#ff84ae');
    const soft = (hex, extra) => std(hex, Object.assign({ roughness: 0.45, envMapIntensity: 0.55, side: T.DoubleSide }, extra));
    const icingMat = soft(0xfff1ea, { roughness: 0.42, emissive: C(0x4a3338) });
    const rose = soft(0xec3f7d, { roughness: 0.24, metalness: 0.08, envMapIntensity: 0.9, emissive: C(0x3a0618) });
    const roseSilk = rose.clone(); roseSilk.emissive = C(0x5a0c28);
    const gold = std(0xffd574, { roughness: 0.3, metalness: 0.65, emissive: C(0x6a4a12), side: T.DoubleSide });
    const inner = std(0x8c2250, { roughness: 0.55, envMapIntensity: 0.6, side: T.DoubleSide });
    const W = 2.0, H = 1.55, R = 0.3;
    const gift = new T.Group();
    gift.scale.setScalar(1.22);
    world.add(gift);
    const giftShade = ground(world, 4.1, 0, 0, 0.6);
    const shell = sweep(W, [[0.2, 0], [0.085, 0.03], [0.02, 0.11], [-0.025, 0.34], [-0.04, 0.72], [-0.02, 1.15], [0.01, H - 0.02], [0.04, H]], R);
    {
      // lay the paper out by the widest ring, so hearts near the corners keep their shape
      const pa2 = shell.attributes.position, ua = shell.attributes.uv, n = pa2.count / 8, along = [0];
      for (let i = 1; i < n; i++) along.push(along[i - 1] + Math.hypot(pa2.getX(4 * n + i) - pa2.getX(4 * n + i - 1), pa2.getZ(4 * n + i) - pa2.getZ(4 * n + i - 1)));
      for (let i = 0; i < pa2.count; i++) ua.setX(i, (along[i % n] / along[n - 1]) * 4);
    }
    const closed = [
      add(gift, shell, wrap),
      add(gift, sweep(W, [[0.04, H], [0.1, H]], R), icingMat),
      add(gift, sweep(W, [[0.1, H], [0.1, 0.08]], R), inner)
    ];
    // at midnight the four sides swap in, each hinged at the bottom so the box blooms open
    const lining = std(0xb8245c, { roughness: 0.62, envMapIntensity: 0.35, emissive: C(0x2a0614) });
    const sides = [0, 1, 2, 3].map((i) => {
      const turn = new T.Group(); turn.rotation.y = i * Math.PI / 2; turn.visible = false;
      const hinge = new T.Group(); hinge.position.set(0, 0, W / 2 - 0.03);
      add(hinge, rbox(W - 0.02, H, 0.06, 0.025), [lining, lining, satin, lining, wrap, wrap], 0, H / 2, 0);
      turn.add(hinge); gift.add(turn);
      return { turn, hinge };
    });
    const floor = add(gift, cap(W - 0.17, 0.2), inner, 0, 0.08, 0);

    const bands = [], skirt = [];          // the ribbon sits on the lid only

    const lid = new T.Group();
    lid.position.y = H + 0.17;
    const LW = W + 0.18;
    const lidPaper = hearted('#ff7faa', '#f9679a');
    add(lid, sweep(LW, [[0.05, -0.19], [0, -0.14], [-0.015, 0], [0, 0.13], [0.04, 0.17]], R + 0.03), lidPaper);
    add(lid, sweep(LW, [[0.07, 0.12], [0.07, -0.19]], R), inner);
    add(lid, sweep(LW, [[0.07, -0.19], [0.05, -0.19]], R), icingMat);
    add(lid, cap(LW - 0.14, R - 0.04), inner, 0, 0.12, 0);
    // snowy icing dripping over the rim
    add(lid, (function () {
      const n = 8, r0 = R + 0.05, A = (LW + 0.07) / 2, k = A - r0, around = [];
      for (let q = 0; q < 4; q++) {
        const turn = q * Math.PI / 2, c = Math.cos(turn), sn = Math.sin(turn);
        const put = (x, z, nx, nz) => around.push([x * c + z * sn, z * c - x * sn, nx * c + nz * sn, nz * c - nx * sn]);
        for (let i = 0; i < 26; i++) put(-k + (2 * k * i) / 26, A, 0, 1);
        for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI / 2; put(k + r0 * Math.sin(a), k + r0 * Math.cos(a), Math.sin(a), Math.cos(a)); }
      }
      around.push(around[0]);
      const len = [0];
      for (let i = 1; i < around.length; i++) len.push(len[i - 1] + Math.hypot(around[i][0] - around[i - 1][0], around[i][1] - around[i - 1][1]));
      const total = len[len.length - 1], drips = 20;
      const depth = (L) => { const u = (L / total) * drips, i = Math.floor(u), f = u - i; return 0.015 + [0.2, 0.09, 0.14, 0.08, 0.24][i % 5] * Math.pow(Math.max(0, Math.sin(Math.PI * f)), 0.65); };
      const rows = [[-0.09, () => 0.235], [-0.02, () => 0.222], [0.025, () => 0.17], [0.032, () => 0.1], [0.04, (d) => 0.075 - d * 0.6], [0.035, (d) => 0.06 - d], [0.008, (d) => 0.05 - d], [-0.03, (d) => 0.07 - d]];
      const pos = [], idx = [], N = around.length;
      rows.forEach(([out, y]) => around.forEach((p, i) => pos.push(p[0] + p[2] * out, y(depth(len[i])), p[1] + p[3] * out)));
      for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < N - 1; i++) { const a = j * N + i, b = a + 1, c = a + N, d = c + 1; idx.push(a, c, b, b, c, d); }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setIndex(idx); g.computeVertexNormals();
      return g;
    })(), icingMat);
    add(lid, cap(LW - 0.1, R - 0.02), icingMat, 0, 0.235, 0);
    gift.add(lid);

    const top = new T.Group();           // ribbon over the lid
    lid.add(top);
    const cross = [
      add(top, rbox(0.3, 0.03, LW + 0.08, 0.012), rose, 0, 0.245, 0),
      add(top, rbox(LW + 0.08, 0.032, 0.3, 0.012), rose, 0, 0.246, 0),
      ...[0, 1, 2, 3].map((i) => {
        const turn = new T.Group(); turn.rotation.y = i * Math.PI / 2; top.add(turn);
        return add(turn, rbox(0.3, 0.45, 0.035, 0.014), rose, 0, 0.03, (LW + 0.07) / 2 + 0.035);
      })
    ];
    const made = makePuffBow();
    const { bow, loops, knot, tails } = made;
    bow.position.y = 0.24;
    bow.rotation.y = 0.2;
    bow.scale.setScalar(1.05);
    top.add(bow);

    // the princess crown rides on the knot until the bears send it to her
    const crown = new T.Group();
    crown.position.set(0, 0.55, 0.045);
    crown.scale.setScalar(1.14);
    lid.add(crown);
    {
      const n = 100, pos = [], idx = [];
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2, f = (i / n * 5) % 1, tip = 1 - Math.abs(f * 2 - 1);
        pos.push(Math.sin(a) * 0.25, 0, Math.cos(a) * 0.25, Math.sin(a) * 0.31, 0.17 + 0.2 * tip, Math.cos(a) * 0.31);
      }
      for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); cg.setIndex(idx); cg.computeVertexNormals();
      add(crown, cg, gold);
      add(crown, new T.TorusGeometry(0.252, 0.035, 12, 48), gold, 0, 0.012, 0).rotation.x = Math.PI / 2;
      for (let i = 0; i < 5; i++) { const a = (i + 0.5) / 5 * Math.PI * 2; add(crown, new T.SphereGeometry(0.048, 16, 12), gold, Math.sin(a) * 0.31, 0.39, Math.cos(a) * 0.31); }
      const gem = std(0xff3f86, { roughness: 0.1, metalness: 0.3, envMapIntensity: 1.4, emissive: C(0x5a0a26) });
      add(crown, new T.SphereGeometry(0.065, 16, 12), gem, 0, 0.1, 0.285).scale.z = 0.5;
    }

    // stand-ins that take over once the bow is untied: two long ends, and one strip for each side of the box
    const ends = [-1, 1].map((d) => {
      const m = flying(bow, 44, 0.12); m.material = roseSilk;
      const c0 = new T.CatmullRomCurve3([[0.03, 0.08, 0.05], [0.3, 0.14, 0.45], [0.52, 0.07, 0.85], [0.66, 0.03, 1.08]].map(([x, y, z]) => new T.Vector3(d * x, y, z)));
      const c1 = new T.CatmullRomCurve3([[0.03, 0.05, 0.03], [0.42, 0.24, 0.3], [0.9, 0.42, 0.5], [1.3, 0.56, 0.58], [1.68, 0.76, 0.56], [2.0, 1.08, 0.46]].map(([x, y, z]) => new T.Vector3(d * x, y, z)));
      const a = new T.Vector3(), b = new T.Vector3(), side = new T.Vector3(1, 0, -d * 0.45), up = new T.Vector3(0.25, 1, 0.1), sd = new T.Vector3();
      const smooth = (x) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
      // q: pulled outwards, f: flying round the box and away
      m.userData.pose = (q, f) => m.userData.draw((u, out) => {
        c0.getPoint(u, a); c1.getPoint(u, b); out.lerpVectors(a, b, q);
        out.y += Math.sin(u * 7 - q * 9) * 0.05 * Math.sin(Math.PI * q) * u;
        if (f > 0) {
          const go = smooth(f * 3.4 - (1 - u) * 1.1), k = Math.max(0, f * 1.45 - (1 - u) * 0.42);
          const ang = (d > 0 ? 0.25 : Math.PI + 0.25) - k * 6.3, rad = 1.5 + 0.5 * k;
          b.set(Math.cos(ang) * rad, 0.8 - 0.95 * Math.sin(Math.PI * Math.min(1, k * 1.9)) + 3.3 * k * k, -Math.sin(ang) * rad);
          b.y += Math.sin(u * 10 - f * 24) * 0.07; b.x += Math.cos(u * 8 - f * 20) * 0.05;
          out.lerp(b, go);
        }
      }, sd.lerpVectors(side, up, smooth(q * 0.5 + f * 4)), (u) => 0.3 * (0.55 + 0.45 * Math.min(1, u * 2.5)) * (1 - smooth(f * 5 - 4)));
      return m;
    });
    const LY = H + 0.17, way = [[LW / 2 + 0.07, LY - 0.18], [LW / 2 + 0.07, LY + 0.21], [LW / 2 + 0.01, LY + 0.25], [0, LY + 0.255]];
    const petals = [0, 1, 2, 3].map((i) => {
      const turn = new T.Group(); turn.rotation.y = i * Math.PI / 2; gift.add(turn);
      const n = 40, m = flying(turn, n); m.material = roseSilk;
      const legs = way.slice(1).map((p, j) => Math.hypot(p[0] - way[j][0], p[1] - way[j][1])), all = legs.reduce((x, y) => x + y);
      // the direction of the strip at each step while it is still wrapped around the box
      const at = (L) => { let j = 0; while (j < legs.length - 1 && L > legs[j]) { L -= legs[j]; j += 1; } const k = Math.min(1, L / legs[j]); return [way[j][0] + (way[j + 1][0] - way[j][0]) * k, way[j][1] + (way[j + 1][1] - way[j][1]) * k]; };
      const dirs = Array.from({ length: n }, (_, j) => { const p = at((j / n) * all), q = at(((j + 1) / n) * all); return [Math.atan2(q[0] - p[0], q[1] - p[1]), Math.hypot(q[0] - p[0], q[1] - p[1])]; });
      const across = new T.Vector3(1, 0, 0), io = (x) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
      m.userData.pose = (t) => {
        const w = io((t - 0.58) / 0.42);                       // whisked away at the end
        turn.rotation.y = i * Math.PI / 2 - w * 1.5;
        const short = 1 - 0.94 * io((t - 0.62) / 0.38);        // it curls up small as it goes
        let z = way[0][0] + w * 0.8, y = way[0][1] + w * w * 3.4;
        m.userData.draw((u, out, j) => {
          if (j) {
            const e = io(t * 2.6 - (1 - u) * 1.15), [th, len] = dirs[j - 1];
            const a = th + (0.35 + u * 1.25 - th) * e + Math.sin(u * 7 - t * 15) * 0.28 * u * Math.sin(Math.PI * t);
            z += Math.sin(a) * len * short; y += Math.cos(a) * len * short;
          }
          out.set(0, y, z);
        }, across, (u) => 0.34 * (1 - 0.75 * io((t - 0.8) / 0.2)) * (t > 0.6 ? 0.55 + 0.45 * Math.sin(Math.PI * u) : 1 - (t / 0.6) * 0.45 * (1 - Math.sin(Math.PI * u))));
      };
      return m;
    });

    // the tag, a little heart
    const tagTex = tex(cv(400, 360, (g) => {
      g.beginPath(); g.moveTo(200, 346); g.bezierCurveTo(-90, 160, 40, -60, 200, 70); g.bezierCurveTo(360, -60, 490, 160, 200, 346); g.closePath();
      g.fillStyle = '#fffaf2'; g.fill(); g.strokeStyle = '#d9a45a'; g.lineWidth = 10; g.stroke();
      g.fillStyle = '#b81f5b'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '700 66px Caveat, cursive'; g.fillText('Open for', 200, 130);
      g.font = '400 84px "Yeseva One", Georgia, serif'; g.fillText('2027', 200, 204);
    }));
    const tag = new T.Group();
    const tagFace = add(tag, new T.PlaneGeometry(0.66, 0.594), new T.MeshBasicMaterial({ map: tagTex, transparent: true, alphaTest: 0.5, side: T.DoubleSide, toneMapped: false }), 0, -0.56, 0, false);
    tagFace.rotation.z = -0.1;
    const string = add(tag, new T.CylinderGeometry(0.011, 0.011, 0.4, 6), brass, -0.02, -0.14, 0, false);
    string.rotation.z = 0.1;
    const TAG = [LW / 2 - 0.08, H + 0.36, LW / 2 + 0.12];
    tag.position.set(...TAG);
    tag.scale.setScalar(0.88);
    gift.add(tag);

    /* ---- the little desk calendar: December 31, with 2027 under it ---- */
    const pageTex = (draw) => tex(cv(512, 520, (g, w, h) => {
      g.fillStyle = '#fffaf7';
      g.beginPath(); g.moveTo(0, 14);
      for (let i = 0; i <= 16; i++) g.lineTo(i * 32, i % 2 ? 4 : 18);
      g.lineTo(w, h); g.lineTo(0, h); g.fill();
      g.textAlign = 'center'; g.textBaseline = 'middle';
      draw(g);
    }));
    const say = (g, text, y, font, color = '#a81b4e') => { g.font = font; g.fillStyle = color; g.fillText(text, 256, y, 480); };
    const pageOld = pageTex((g) => {
      say(g, 'December', 80, '400 88px "Yeseva One", Georgia, serif');
      say(g, '31', 278, '400 290px "Yeseva One", Georgia, serif');
      say(g, 'Thursday', 462, '800 52px Nunito, sans-serif', '#5a1230');
    });
    const pageNew = pageTex((g) => {
      say(g, 'January 1', 80, '400 80px "Yeseva One", Georgia, serif');
      say(g, '2027', 252, '400 196px "Yeseva One", Georgia, serif');
      say(g, '365 new days', 386, '700 84px Caveat, cursive', '#5a1230');
      g.textAlign = 'left'; g.fillText('with you', 104, 462); g.textAlign = 'center';
      heartPath(g, 398, 462, 1.35, 0.12); g.fillStyle = '#e83f7c'; g.fill();
    });
    const cal = new T.Group();
    const CAL = 0.8;
    cal.position.set(0, 0.05, 2.45);
    cal.rotation.y = -0.16;
    cal.visible = false;
    world.add(cal);
    const stand = std(0xe8437c, { roughness: 0.32, metalness: 0.08 });
    const rear = new T.Group(); rear.position.set(0, 1.66, -0.1); rear.rotation.x = 0.3; cal.add(rear);
    add(rear, rbox(1.56, 1.7, 0.06, 0.028), stand, 0, -0.85, -0.04);
    const front = new T.Group(); front.position.set(0, 1.66, -0.06); front.rotation.x = -0.14; cal.add(front);
    add(front, rbox(1.62, 1.72, 0.09, 0.035), stand, 0, -0.85, 0);
    const page = (map) => new T.MeshBasicMaterial({ map, transparent: true, toneMapped: false, side: T.DoubleSide });
    add(front, new T.PlaneGeometry(1.44, 1.46), page(pageTex(() => {})), 0, -0.9, 0.047, false).receiveShadow = false;
    const leaf = new T.Group();           // January, held at the top so the wind can lift it
    leaf.position.set(0, -0.16, 0.053);
    front.add(leaf);
    add(leaf, new T.PlaneGeometry(1.46, 1.48), page(pageNew), 0, -0.74, 0, false).receiveShadow = false;
    const flip = new T.Group();           // the page that gets torn off, held at its top edge
    flip.position.set(0, -0.16, 0.062);
    front.add(flip);
    const oldSheet = add(flip, new T.PlaneGeometry(1.46, 1.48), page(pageOld), 0, -0.74, 0, false);
    oldSheet.receiveShadow = false;
    for (const x of [-0.45, 0.45]) {
      const loop = add(front, new T.TorusGeometry(0.11, 0.03, 12, 32), brass, x, -0.07, 0.02);
      loop.rotation.y = Math.PI / 2;
    }
    for (const [k, x, y, s] of [[0, 0.84, 0.02, 0.42], [3, -0.72, 0.0, 0.3]]) {
      const f = flower(k, s); f.position.set(x, y, 0.3); cal.add(f);
    }
    ground(cal, 2.3, 0, 0, 0.5);

    /* ---- the letter: a little envelope that floats up out of the box ---- */
    const envTex = tex(cv(512, 340, (g, w, h) => {
      g.fillStyle = '#fffaf4'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#ffb3cd'; g.lineWidth = 9; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(6, h - 6); g.lineTo(w / 2, h * 0.5); g.lineTo(w - 6, h - 6); g.stroke();
      g.fillStyle = '#ffd3e2';
      g.beginPath(); g.moveTo(4, 4); g.lineTo(w / 2, h * 0.62); g.lineTo(w - 4, 4); g.closePath(); g.fill(); g.stroke();
      g.save(); g.translate(w / 2, h * 0.56); // a heart seal holds it shut
      g.shadowColor = 'rgba(150,20,70,.4)'; g.shadowBlur = 14; g.shadowOffsetY = 7;
      g.fillStyle = '#e83f7c';
      g.beginPath(); g.moveTo(0, 58); g.bezierCurveTo(-100, 0, -52, -78, 0, -30); g.bezierCurveTo(52, -78, 100, 0, 0, 58); g.fill();
      g.restore();
    }));
    const envelope = new T.Group();
    envelope.visible = false;
    const post = new T.Group();           // the part that sways
    envelope.add(post);
    add(post, rbox(1.4, 0.94, 0.09, 0.04), std(0xffc3d8, { roughness: 0.45, emissive: C(0x5a2438) }));
    add(post, new T.PlaneGeometry(1.32, 0.86), new T.MeshBasicMaterial({ map: envTex, toneMapped: false }), 0, 0, 0.047, false).receiveShadow = false;
    const hintTex = tex(cv(384, 96, (g, w, h) => {
      g.font = '400 58px "Cherry Bomb One", Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 12; g.lineJoin = 'round'; g.strokeStyle = '#a81b4e';
      g.strokeText('tap me', w / 2 - 32, h / 2); heartPath(g, w / 2 + 104, h / 2 + 2, 1.05, 0.1); g.stroke();
      g.fillStyle = '#fff'; g.fillText('tap me', w / 2 - 32, h / 2);
      heartPath(g, w / 2 + 104, h / 2 + 2, 1.05, 0.1); g.fillStyle = '#ff8fb8'; g.fill();
    }));
    // "tap me" is part of the envelope: it bobs, tilts and beats with it
    const hint = add(post, new T.PlaneGeometry(1.75, 0.44), new T.MeshBasicMaterial({ map: hintTex, transparent: true, depthWrite: false, toneMapped: false }), 0, -0.76, 0.06, false);
    hint.receiveShadow = false;
    const halo = new T.Sprite(new T.SpriteMaterial({ map: dot, color: C(0xffd9a0), transparent: true, opacity: 0.45, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }));
    halo.scale.set(2.4, 1.8, 1); halo.position.z = -0.2;
    envelope.add(halo);
    // a roomy invisible pad, so a tap near the envelope counts too
    const pad = new T.Mesh(new T.PlaneGeometry(2.0, 1.9), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    pad.position.set(0, -0.25, 0.12);
    envelope.add(pad);
    world.add(envelope);
    const ENV_AT = new T.Vector3(0.05, 3.05, 0.4);
    const ray = new T.Raycaster();
    // was the tap on the envelope (or its "tap me")?
    const onEnvelope = (x, y) => {
      if (!envelope.visible) return false;
      ray.setFromCamera({ x: (x / window.innerWidth) * 2 - 1, y: 1 - (y / window.innerHeight) * 2 }, camera);
      return ray.intersectObjects([pad, post], true).length > 0;
    };

    /* ---- what is inside ---- */
    const bear = window.makeBear(T, { C, flower }), act = bear.act;
    const teddy = new T.Group();
    teddy.add(bear.root);
    teddy.visible = false;
    // his girl: she does what he does a blink later, on the other side
    const her = window.makeBear(T, { C, flower, girl: true }), girl = new T.Group();
    girl.add(her.root); girl.visible = false; gift.add(girl);
    let trail = [], herWave = null, story = false, carry = 0;
    const herAct = {};                    // things only she does
    const bouquet = bear.bouquet; bouquet.visible = false; gift.add(bouquet);
    // the flying kiss: a shiny little heart
    const hs = new T.Shape(); hs.moveTo(0, -0.42); hs.bezierCurveTo(-0.62, 0.0, -0.5, 0.46, -0.24, 0.46); hs.bezierCurveTo(-0.08, 0.46, 0, 0.34, 0, 0.24); hs.bezierCurveTo(0, 0.34, 0.08, 0.46, 0.24, 0.46); hs.bezierCurveTo(0.5, 0.46, 0.62, 0.0, 0, -0.42);
    const kissHeart = new T.Mesh(new T.ExtrudeGeometry(hs, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.08, bevelSegments: 8, curveSegments: 20 }), std(0xff3f7f, { roughness: 0.22, emissive: C(0x8a1440), transparent: true }));
    kissHeart.renderOrder = 8; kissHeart.visible = false; gift.add(kissHeart);
    const pa = new T.Vector3(), pb = new T.Vector3();
    const inGift = (o, to) => { o.getWorldPosition(to); return gift.worldToLocal(to); };
    function holdBouquet() {
      bouquet.visible = teddy.visible;
      if (!teddy.visible) return;
      gift.updateWorldMatrix(true, true);
      inGift(bear.paws[0], pa); inGift(her.paws[1], pb);
      bouquet.position.lerpVectors(pa, pb, carry);
      bouquet.position.y += Math.sin(carry * Math.PI) * 0.42;
      bouquet.position.z += Math.sin(carry * Math.PI) * 0.12;
      bouquet.rotation.set(0, 0, 0.26 - 0.5 * carry + Math.sin(carry * Math.PI * 2) * 0.15);
      bouquet.scale.setScalar(Math.max(0.001, teddy.scale.x * 1.02 * (1 - act.peek)));
    }
    const mouth = new T.Vector3();
    const faceOf = (b, to) => { to.set(0, 0.34, 0.8); b.head.localToWorld(to); return gift.worldToLocal(to); };
    const hearts = (from, n, up) => { for (let i = 0; i < n; i++) { const f = flower(i % 2 ? 7 : 8, rand(0.16, 0.3), { depthWrite: false }); f.renderOrder = 7; f.position.copy(from); gift.localToWorld(f.position); world.worldToLocal(f.position); fling(f, rand(-0.9, 0.9), rand(up * 0.6, up), rand(-0.1, 0.5), 1.7, 0.4, 1.2); } };

    /* ---- the gold key he holds out after the letter ---- */
    const keyG = new T.Group(), keyPost = new T.Group();
    keyG.visible = false; keyG.add(keyPost); gift.add(keyG);
    const keyGold = std(0xffc94d, { metalness: 0.75, roughness: 0.25, envMapIntensity: 1.5, emissive: C(0x8a5a10) });
    {
      const pts = [];
      for (let i = 0; i <= 48; i++) {
        const t = (i / 48) * Math.PI * 2;
        pts.push(new T.Vector3(0.0135 * 16 * Math.sin(t) ** 3, 0.44 + 0.0135 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)), 0));
      }
      add(keyPost, new T.TubeGeometry(new T.CatmullRomCurve3(pts.slice(0, 48), true), 96, 0.055, 12, true), keyGold);
      add(keyPost, new T.CylinderGeometry(0.052, 0.052, 0.56, 16), keyGold, 0, -0.06, 0);
      add(keyPost, new T.SphereGeometry(0.052, 16, 12), keyGold, 0, -0.34, 0);
      add(keyPost, rbox(0.19, 0.075, 0.08, 0.025), keyGold, 0.11, -0.3, 0);
      add(keyPost, rbox(0.14, 0.065, 0.08, 0.022), keyGold, 0.09, -0.18, 0);
      const ribbonPink = std(0xec3f7d, { roughness: 0.3, emissive: C(0x4a0a20) });
      [-1, 1].forEach((d) => { const loop = add(keyPost, new T.TorusGeometry(0.075, 0.03, 10, 24), ribbonPink, d * 0.09, 0.19, 0.05); loop.scale.set(1.15, 0.75, 1); loop.rotation.z = d * 0.4; });
      add(keyPost, new T.SphereGeometry(0.045, 16, 12), ribbonPink, 0, 0.19, 0.07);
    }
    const keyHintTex = tex(cv(512, 96, (g, w, h) => {
      g.font = '400 58px "Cherry Bomb One", Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 12; g.lineJoin = 'round'; g.strokeStyle = '#a81b4e';
      g.strokeText('tap the key', w / 2, h / 2); g.fillStyle = '#fff'; g.fillText('tap the key', w / 2, h / 2);
    }));
    const keyHint = add(keyPost, new T.PlaneGeometry(1.7, 0.32), new T.MeshBasicMaterial({ map: keyHintTex, transparent: true, depthWrite: false, depthTest: false, toneMapped: false }), 0.1, -0.56, 0.1, false);
    keyHint.receiveShadow = false; keyHint.renderOrder = 7;
    const keyHalo = new T.Sprite(new T.SpriteMaterial({ map: dot, color: C(0xffc45a), transparent: true, opacity: 0.55, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }));
    keyHalo.scale.set(1.25, 1.5, 1); keyHalo.position.set(0, 0.2, -0.12);
    keyG.add(keyHalo);
    const keyPad = new T.Mesh(new T.PlaneGeometry(1.25, 1.55), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    keyPad.position.set(0, 0.05, 0.12);
    keyG.add(keyPad);
    const onKey = (x, y) => {
      if (!keyG.visible) return false;
      ray.setFromCamera({ x: (x / window.innerWidth) * 2 - 1, y: 1 - (y / window.innerHeight) * 2 }, camera);
      return ray.intersectObjects([keyPad, keyPost], true).length > 0;
    };
    let keyArm = 0, keyPop = 0;
    // called after the bear has moved: lift his free arm and put the key in that paw
    function holdKey() {
      const has = keyGot && teddy.visible;
      keyPop = still ? (has ? 1 : 0) : has ? keyPop + (1 - keyPop) * 0.12 : 0;
      keyArm = still ? keyPop : keyArm + ((has && !story ? 1 : 0) - keyArm) * 0.12;
      keyG.visible = has;
      if (!has) { keyArm = 0; return; }
      const arm = bear.paws[0].parent;
      arm.rotation.x += (-1.05 - arm.rotation.x) * keyArm;
      arm.rotation.z += (-1.0 - arm.rotation.z) * keyArm;
      gift.updateWorldMatrix(true, true);
      inGift(bear.paws[0], pa);
      keyG.position.set(pa.x - 0.04, pa.y + 0.16, pa.z + 0.2);
      keyG.scale.setScalar(Math.max(0.001, keyPop));
      keyPost.position.y = still ? 0 : Math.sin(now * 2.1 + 1.6) * 0.04;
      keyPost.rotation.z = 0.12 + (still ? 0 : Math.sin(now * 1.6) * 0.07);
      keyPost.scale.setScalar(1 + (still ? 0 : Math.max(0, Math.sin(now * 3.4)) * 0.05));
      keyHint.visible = !story && !asleep;
    }

    /* ---- their little love story ---- */
    const upDown = (at, dur, fn) => { doing(0.28, (t) => fn(ease.io(t)), { delay: at }); doing(0.3, (t) => fn(1 - ease.io(t)), { delay: at + dur }); };
    // she blows a kiss, it flies over, he catches it, and he is kilig
    function kiss(at) {
      upDown(at, 0.85, (k) => { herAct.kiss = k; });
      upDown(at + 0.1, 0.7, (k) => { herAct.happy = k; });
      upDown(at + 0.95, 0.75, (k) => { herAct.blow = k; });
      after(at + 0.75, () => SFX.kiss());
      let trailAt = 0;
      doing(1.35, (t) => {
        if (!kissHeart.visible) { kissHeart.visible = true; faceOf(her, mouth); }
        inGift(bear.paws[1], pb);
        kissHeart.position.lerpVectors(mouth, pb, t);
        kissHeart.position.y += Math.sin(t * Math.PI) * 0.3 + Math.sin(t * Math.PI * 4) * 0.07;
        kissHeart.position.z += 0.1 + Math.sin(t * Math.PI) * 0.15;
        kissHeart.rotation.set(0, Math.sin(t * Math.PI * 3) * 0.7, Math.sin(t * Math.PI * 4) * 0.25);
        kissHeart.scale.setScalar(0.52 * Math.min(1, t / 0.18) * (1 + Math.sin(t * 28) * 0.08) * (t > 0.93 ? (1 - t) / 0.07 + 0.05 : 1));
        if (t - trailAt > 0.1) { trailAt = t; hearts(kissHeart.position, 1, 0.5); }
      }, { delay: at + 1.05, done: () => { kissHeart.visible = false; hearts(pb, 6, 1.6); SFX.toy('teddy'); land(); } });
      doing(0.35, (t) => { act.grab = ease.back(t); }, { delay: at + 1.75 });
      doing(0.35, (t) => { act.grab = 1 - t; act.hug = ease.io(t); act.happy = t; }, { delay: at + 2.5 });      // he keeps it on his heart
      doing(0.35, (t) => { act.kilig = ease.io(t); act.hug = 1 - t; }, { delay: at + 3.35 });
      after(at + 3.4, () => SFX.kilig());
      doing(2.1, (t) => { const u = Math.abs(Math.sin(t * Math.PI * 5)); act.air = u * 0.35; act.squash = (1 - u) * 0.3 * Math.sin(t * Math.PI); act.lift = u * 0.16 * Math.sin(t * Math.PI); }, { delay: at + 3.45 });
      [3.5, 3.9, 4.3, 4.7, 5.1].forEach((d) => after(at + d, () => { faceOf(bear, mouth); mouth.y += 0.35; hearts(mouth, 4, 2.0); }));
      upDown(at + 3.6, 1.7, (k) => { herAct.happy = k; herAct.squash = k * 0.12 * Math.sin(now * 14); });      // she giggles
      doing(0.45, (t) => { act.kilig = 1 - ease.io(t); act.happy = act.kilig; }, { delay: at + 5.6, done: () => { act.happy = 0; act.air = 0; act.squash = 0; act.lift = 0; } });
      return at + 6.1;
    }
    const CLOSE = -0.8;
    function pairUp(p0) {
      doing(0.9, (t) => {
        teddy.position.x = p0.x + (CLOSE - p0.x) * ease.io(t);
        teddy.position.y = p0.y + Math.abs(Math.sin(t * Math.PI * 4)) * 0.03;
        act.step = Math.sin(t * Math.PI * 4) * 0.8 * (1 - t);
        teddy.rotation.y = 0.16 * (1 - t);
      });
      doing(0.8, (t) => { const k = ease.io(t); cal.position.z = 2.45 + 0.42 * k; cal.scale.setScalar(CAL * (1 - 0.15 * k)); }, { delay: 0.1 });     // the calendar makes room, so their paws show
      doing(0.6, (t) => { act.pair = ease.io(t); }, { delay: 0.6, done: () => {
        story = false; touched = now; SFX.toy('tree');
        pa.set(0, teddy.position.y + 1.25, teddy.position.z + 0.2); hearts(pa, 7, 1.6);
      } });
      upDown(1.0, 1.1, (k) => { act.happy = k; herAct.happy = k; });
    }

    /* ---- no taps for a while: they fall asleep on each other ---- */
    let touched = 0, asleep = false, zAt = 0;
    const zTex = tex(cv(64, 64, (g) => { g.font = '400 58px "Cherry Bomb One", Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 8; g.lineJoin = 'round'; g.strokeStyle = '#b81f5c'; g.strokeText('z', 32, 30); g.fillStyle = '#fff'; g.fillText('z', 32, 30); }));
    function sleepy() {
      if (!$('lay').hidden || !$('big').hidden || !gal.hidden) touched = now;
      if (!asleep && act.pair === 1 && !story && !act.wave && now - touched > 20) {
        asleep = true; zAt = now + 1.6;
        doing(1.6, (t) => { if (asleep) act.sleep = ease.io(t); });
      }
      if (asleep && now > zAt) {
        zAt = now + 1.15;
        const z = new T.Sprite(new T.SpriteMaterial({ map: zTex, transparent: true, depthWrite: false, toneMapped: false }));
        const s = rand(0.36, 0.52); z.scale.set(s, s, 1); z.renderOrder = 9;
        z.position.set(rand(0.3, 0.45), teddy.position.y + 1.8, teddy.position.z + 0.3); gift.localToWorld(z.position); world.worldToLocal(z.position);
        fling(z, rand(0.28, 0.42), 0.6, 0, 2.6, -0.05, 0.1);
      }
    }
    function wake() {
      if (!asleep) return false;
      asleep = false; touched = now;
      const from = act.sleep;
      doing(0.3, (t) => { act.sleep = from * (1 - t); });
      SFX.toy('teddy'); hello(0.25); after(0.35, () => { herWave = now; });
      return true;
    }

    /* ---- a shooting star to wish on ---- */
    let starAt = 0, comet = null;
    function shootingStar() {
      if (!starAt) { if (act.pair === 1) starAt = now + 5; return; }
      if (now < starAt || comet || story || !$('lay').hidden || !$('big').hidden || !gal.hidden) return;
      const d = document.createElement('div'), left = Math.random() < 0.5, W = innerWidth, y = innerHeight * rand(0.19, 0.25), way = left ? 1 : -1;
      d.className = 'star'; d.innerHTML = '<i></i><svg viewBox="0 0 40 40"><path d="M20 2l5.200 11.300 12.300 1.500-9.100 8.400 2.400 12.200L20 29.300 9.200 35.400l2.400-12.200-9.100-8.400 12.300-1.500z" fill="#ffe9a8" stroke="#fff" stroke-width="2.500" stroke-linejoin="round"/></svg>';
      d.firstChild.style.transform = `rotate(${left ? 12 : 168}deg)`;
      $('stage').appendChild(d); comet = d;
      const x0 = left ? -60 : W + 20, a = d.animate([
        { transform: `translate(${x0}px,${y}px)` }, { transform: `translate(${x0 + way * (W + 120) * 0.5}px,${y + innerHeight * 0.05}px)`, offset: 0.55 }, { transform: `translate(${x0 + way * (W + 120)}px,${y + innerHeight * 0.13}px)` }
      ], { duration: 3000, easing: 'linear' });
      a.onfinish = () => { d.remove(); if (comet === d) comet = null; };
      starAt = now + rand(14, 22);
    }
    function wish(x, y) {
      if (!comet) return false;
      const b = comet.lastChild.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
      if (Math.hypot(x - cx, y - cy) > 62) return false;
      comet.remove(); comet = null;
      FX.sparkle(cx, cy, 70); SFX.wish();
      const old = document.querySelector('.wish'); if (old) old.remove();
      const w = document.createElement('div'); w.className = 'wish'; w.setAttribute('role', 'status'); w.textContent = 'make a wish, baby';
      $('stage').appendChild(w);
      w.animate([{ opacity: 0, transform: 'translateX(-50%) scale(.6)' }, { opacity: 1, transform: 'translateX(-50%) scale(1.06)', offset: 0.1 }, { opacity: 1, transform: 'translateX(-50%) scale(1)', offset: 0.16 }, { opacity: 1, transform: 'translateX(-50%) translateY(-4px)', offset: 0.85 }, { opacity: 0, transform: 'translateX(-50%) translateY(-16px)' }], { duration: 4200, easing: 'ease-out' }).onfinish = () => w.remove();
      return true;
    }
    function love() {
      if (still) { carry = 1; act.hold = 1; herAct.hold = 1; return; }
      story = true;
      const p0 = teddy.position.clone(), r0 = 0.7;
      const steps = (at, dur, from, to) => doing(dur, (t) => {
        const k = from + (to - from) * ease.io(t);
        teddy.position.set(p0.x + 0.2 * k, p0.y + Math.abs(Math.sin(t * Math.PI * 4)) * 0.03, p0.z - 0.16 * k);
        act.step = Math.sin(t * Math.PI * 4) * 0.8 * (1 - t);
      }, { delay: at });
      const turn = (at, dur, a, b) => doing(dur, (t) => { teddy.rotation.y = a + (b - a) * ease.io(t); }, { delay: at });
      steps(0, 0.8, 0, 1); turn(0, 0.6, 0, r0);
      doing(0.45, (t) => { act.give = ease.io(t); }, { delay: 0.8 });                                   // "for you"
      doing(0.45, (t) => { herAct.hold = ease.io(t); }, { delay: 1.0 });
      doing(0.75, (t) => { carry = ease.io(t); }, { delay: 1.45, done: () => { SFX.toy('tree'); hearts(bouquet.position, 6, 1.5); } });
      doing(0.4, (t) => { act.give = 1 - t; act.hold = t; }, { delay: 2.2 });
      upDown(2.35, 1.0, (k) => { herAct.happy = k; herAct.sniff = k; });                                 // she smells them
      turn(3.2, 0.5, r0, 0.42);
      const end = kiss(3.5);
      steps(end, 0.8, 1, 0); turn(end, 0.7, 0.42, 0.16);
      after(end + 0.85, () => { teddy.position.copy(p0); pairUp(p0); });
    }
    function follow() {
      girl.visible = teddy.visible;
      if (!teddy.visible) { trail = []; return; }
      trail.push({ t: now, p: teddy.position.clone(), k: teddy.scale.x, ry: teddy.rotation.y, a: Object.assign({}, act) });
      while (trail.length > 2 && trail[1].t <= now - 0.13) trail.shift();
      const o = trail[0], A = her.act, w = herWave === null ? 2 : (now - herWave) / 1.9;
      girl.position.set(-o.p.x, o.p.y, o.p.z); girl.scale.setScalar(o.k); girl.rotation.y = -o.ry;
      Object.assign(A, o.a, { reach: 0, look: -o.a.look, step: -o.a.step });
      ['give', 'hold', 'kiss', 'blow', 'grab', 'hug', 'kilig', 'happy', 'sniff'].forEach((n) => { A[n] = 0; });
      if (!story) A.happy = o.a.happy;
      if (story) { A.cheer = 0; A.squash = 0; A.air = 0; A.look = 0; }
      Object.assign(A, herAct);
      A.wave = w >= 0 && w < 1 ? ease.io(Math.max(0, Math.min(1, w / 0.2, (1 - w) / 0.2))) : 0;
      A.swing = Math.max(0, Math.min(1, (w - 0.14) / 0.72));
    }
    // k is the same size number as before; squash and hops happen inside the bear
    const sizeTed = (k) => teddy.scale.setScalar(k * 0.458);
    const doing = (dur, fn, opt = {}) => tween(dur, fn, Object.assign({ e: (t) => t }, opt));
    // one friendly wave: arm up, three swings, arm down
    const hello = (delay = 0) => { doing(1.9, (t) => { act.wave = ease.io(Math.max(0, Math.min(1, t / 0.2, (1 - t) / 0.2))); act.swing = Math.max(0, Math.min(1, (t - 0.14) / 0.72)); }, { delay }); };
    const land = () => doing(0.5, (t) => { act.squash = Math.sin(t * Math.PI * 2.5) * (1 - t); });
    gift.add(teddy);
    const glow = new T.Sprite(new T.SpriteMaterial({ map: dot, color: C(0xffd9a0), transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }));
    glow.position.set(0, H + 0.35, -0.75);
    glow.scale.set(3.4, 2.2, 1);
    gift.add(glow);

    const burst = new T.Sprite(new T.SpriteMaterial({ map: dot, color: C(0xfff0d0), transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }));
    burst.position.set(0, H * 0.9, -0.3);
    gift.add(burst);
    const ring = new T.Mesh(new T.RingGeometry(0.85, 1.0, 64), new T.MeshBasicMaterial({ color: C(0xffd27a), transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, toneMapped: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.12;
    world.add(ring);

    /* ---- snow and stars ---- */
    // a fluffy puff: a soft middle with little soft bumps around it, no hard edge
    const puff = tex(cv(96, 96, (g) => {
      const blob = (x, y, rad, a) => {
        const f = g.createRadialGradient(x, y, 0, x, y, rad);
        f.addColorStop(0, `rgba(255,255,255,${a})`); f.addColorStop(0.5, `rgba(255,252,248,${a * 0.6})`); f.addColorStop(1, 'rgba(255,248,240,0)');
        g.fillStyle = f; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
      };
      blob(48, 48, 34, 0.95);
      for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283; blob(48 + Math.cos(a) * 21, 48 + Math.sin(a) * 21, 22, 0.55); }
    }));
    const cloud = (n, fill, color, size, opacity, map = dot) => {
      const pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) pos.set(fill(), i * 3);
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(pos, 3));
      const p = new T.Points(g, new T.PointsMaterial({ map, color: C(color), size, transparent: true, opacity, depthWrite: false, toneMapped: false }));
      scene.add(p);
      return p;
    };
    cloud(140, () => [rand(-16, 16), rand(-6, 20), rand(-22, -12)], 0xffe9f2, 0.2, 0.8);
    // soft snow: many small flakes far off and a few big ones close by
    const spread = Math.max(5, 7 * window.innerWidth / window.innerHeight);
    const many = Math.min(2.4, spread / 5);
    const snows = [
      cloud(Math.round(170 * many), () => [rand(-spread, spread), rand(-8, 11), rand(-5, 2)], 0xfff0e4, 0.4, 0.85, puff),
      cloud(Math.round(30 * many), () => [rand(-spread, spread), rand(-8, 11), rand(3, 8)], 0xfff3ea, 0.72, 0.7, puff)
    ];

    /* ---- animation ---- */
    let tweens = [];
    const ease = {
      out: (t) => 1 - Math.pow(1 - t, 3),
      io: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
      back: (t) => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2)
    };
    let now = 0;
    const tween = (dur, fn, { delay = 0, e = ease.out, done } = {}) => {
      if (still) { fn(1); if (done) done(); return; }
      tweens.push({ t0: now + delay, dur, fn, e, done });
    };

    const bits = [];       // flying flowers, hearts and sparks
    const fling = (obj, vx, vy, vz, life, gravity = 4, drag = 0.9) => {
      world.add(obj);
      bits.push({ obj, vx, vy, vz, life, age: 0, gravity, drag, size: obj.scale.x });
    };
    const pop = (n, up) => {
      for (let i = 0; i < n; i++) {
        const k = [7, 8, 0, 2, 7, 8, 3, 1][i % 8];
        const f = flower(k, rand(0.24, 0.42), { depthWrite: false });
        f.position.set(rand(-0.6, 0.6), H * 1.22, rand(-0.6, 0.6));
        fling(f, rand(-2.2, 2.2), rand(up * 0.6, up), rand(-1.6, 1.8), 2.6, 5.5, 0.7);
      }
    };
    let punch = 0;
    const after = (sec, fn) => tween(0.001, () => {}, { delay: sec, done: fn });

    const TED = 1.72;           // how big he is on the snow
    let near = 0, lean = 0;    // camera closing in, and Teddy leaning over to tear

    function play(s, done, ready) {
      const to = minute + 1;
      const from = minute; minute = to;
      tween(0.5, (t) => drawClock(from + (to - from) * t), { e: ease.back });
      if (s === 1) {
        // 1. two soft tugs: the ends stretch out while the loops are drawn through the knot
        const UNTIE = 1.05;
        tails.forEach((g) => { g.visible = false; }); ends.forEach((m) => { m.visible = true; m.userData.pose(0, 0); });
        doing(UNTIE, (t) => {
          const q = t < 0.34 ? 0.2 * Math.sin((t / 0.34) * Math.PI / 2 * 1.25) : 0.185 + 0.815 * ease.io((t - 0.34) / 0.66);
          loops.forEach((l, n) => l.userData.pull(Math.min(1, n > 1 ? q * 1.12 : q)));
          ends.forEach((m) => m.userData.pose(q, 0));
          bow.position.y = 0.24 + Math.sin(t * Math.PI) * 0.05;
          knot.rotation.z = Math.sin(t * Math.PI * 4) * 0.16 * t; knot.scale.setScalar(1 + 0.14 * Math.sin(t * Math.PI * 2.5));
        }, { done: () => { loops.forEach((l) => { l.visible = false; }); } });
        // 2. pop! the knot lets go
        after(UNTIE - 0.04, () => { hearts(new T.Vector3(0, H + 0.6, 0.1), 9, 2.2); pop(5, 3.4); });
        doing(0.26, (t) => { knot.scale.setScalar(Math.max(0.001, t < 0.35 ? 1 + t * 1.6 : 1.56 * (1 - (t - 0.35) / 0.65))); }, { delay: UNTIE - 0.06, done: () => { knot.visible = false; } });
        // the knot pops out from under the crown: it hops, spins once and lands on the icing
        const c0y = crown.position.y;
        doing(0.7, (t) => {
          crown.position.y = c0y + (0.25 - c0y) * t * t + Math.sin(t * Math.PI) * 0.55;
          crown.rotation.y = ease.io(t) * Math.PI * 2;
        }, { delay: UNTIE - 0.04, done: () => { crown.rotation.y = 0; crown.position.y = 0.25; SFX.toy('tree'); } });
        // 3. the two ends swirl round the box and fly off into the sky
        let puffAt = 0;
        doing(1.75, (t) => {
          ends.forEach((m) => m.userData.pose(1, t));
          if (!still && t - puffAt > 0.09 && t < 0.8) {        // little hearts fall off behind them
            puffAt = t;
            ends.forEach((m) => { const p = m.geometry.attributes.position; pa.set(p.getX(12), p.getY(12), p.getZ(12)); bow.localToWorld(pa); gift.worldToLocal(pa); hearts(pa, 1, 0.5); });
          }
        }, { delay: UNTIE, done: () => { ends.forEach((m) => { m.visible = false; }); } });
        // 4. and the wrapping opens like a flower, one petal for each side
        after(UNTIE + 0.12, () => {
          [...bands, ...skirt, ...cross].forEach((m) => { m.visible = false; });
          petals.forEach((m) => { m.visible = true; m.userData.pose(0); });
        });
        petals.forEach((m, n) => doing(1.6, (t) => m.userData.pose(t), { delay: UNTIE + 0.14 + n * 0.05, done: () => { m.visible = false; } }));
        // the tag floats down like a leaf
        const ty = tag.position.y;
        tween(1.25, (t) => {
          tag.position.set(TAG[0] + t * 0.15 + Math.sin(t * Math.PI * 3) * 0.14 * (1 - t), ty + (0.62 - ty) * t, TAG[2] + t * 0.95);
          tag.rotation.set(-t * 1.0, 0, -t * 0.25 + Math.sin(t * Math.PI * 3) * 0.2 * (1 - t));
        }, { delay: 1.0, e: ease.io });
        return 2800;
      }
      if (s === 2) {
        const y0 = lid.position.y, DUCK = -0.1;
        teddy.visible = true;
        bear.calm(); act.peek = 1; sizeTed(1.25);
        teddy.position.set(-0.47, DUCK, 0);
        // 1. knock, knock: something bumps the lid from inside
        const knock = (at, side) => doing(0.34, (t) => {
          const u = Math.sin(t * Math.PI);
          lid.position.y = y0 + u * 0.17; lid.rotation.z = side * u * 0.09;
          gift.position.x = Math.sin(t * Math.PI * 4) * 0.035 * (1 - t);
        }, { delay: at });
        knock(0.05, 1); knock(0.5, -1);
        // 2. the lid tips up on their heads and four eyes look out: left, right, then at her
        const tip = (k) => { teddy.position.y = DUCK + 0.88 * k; lid.position.y = y0 + 0.55 * k; lid.position.z = -0.12 * k; lid.rotation.x = -0.5 * k; };
        tween(0.5, tip, { delay: 1.0, e: ease.back });
        tween(0.5, (t) => { glow.material.opacity = 0.35 * t; glowLight.intensity = 0.7 * t; }, { delay: 1.0 });
        doing(0.95, (t) => { act.look = Math.sin(t * Math.PI * 2) * -0.9; }, { delay: 1.45 });
        // 3. they duck down to get ready...
        tween(0.26, (t) => { tip(1 - 0.92 * t); act.squash = 0.4 * t; }, { delay: 2.42, e: ease.io });
        // 4. ...and throw the lid off together with both paws
        doing(0.16, (t) => { act.push = t; }, { delay: 2.7 });
        doing(0.16, (t) => { act.squash = 0.4 * (1 - t); }, { delay: 2.84 });
        doing(0.62, (t) => { teddy.position.y = DUCK + 0.07 + (0.85 - 0.07) * ease.out(Math.min(1, t * 1.7)) + Math.sin(t * Math.PI) * 0.42; }, { delay: 2.86 });
        tween(0.4, (t) => { lid.position.set(-0.1 * t, y0 + 0.05 + 1.95 * t, -0.35 * t); lid.rotation.set(-0.35 * t, 0, Math.sin(t * Math.PI) * 0.1); }, { delay: 2.88 });
        tween(0.7, (t) => {
          lid.position.set(-0.1 - 0.45 * t, y0 + 2.0 + (0.72 - y0 - 2.0) * t * t, -0.35 - 1.7 * t);
          lid.rotation.set(-0.35 - 0.77 * t, 0.25 * t, 0.1 * t);
        }, { delay: 3.28, e: ease.io, done: () => { gift.position.x = 0.0; } });
        tween(0.6, (t) => { glow.material.opacity = 0.35 + 0.25 * t; glowLight.intensity = 0.7 + 0.4 * t; }, { delay: 2.9 });
        after(2.9, () => { pop(10, 4.5); hearts(new T.Vector3(0, H + 0.6, 0.3), 5, 1.8); });
        crownToHer(2.9);
        doing(0.35, (t) => { act.push = 1 - ease.io(t); }, { delay: 3.5 });
        // they giggle, then settle with their paws on the edge
        doing(0.9, (t) => { act.happy = t < 0.85 ? 1 : 0; act.squash = Math.sin(t * Math.PI * 6) * 0.14 * (1 - t); }, { delay: 3.55 });
        doing(1.9, (t) => { act.look = Math.sin(t * Math.PI * 2) * -0.6 * (1 - t * 0.3); }, { delay: 4.6 });
        if (still) { teddy.position.y = 0.75; act.push = 0; act.happy = 0; act.squash = 0; }
        return 4000;
      }
      // midnight: the box trembles, then everything bursts out at once
      spin = Math.max(-0.32, Math.min(0.32, spin));
      teddy.visible = true;
      tween(0.95, (t) => {
        const amp = t < 1 ? 0.012 + 0.05 * t : 0;
        gift.position.x = Math.sin(t * 70) * amp;
        gift.rotation.z = Math.sin(t * 55) * amp * 0.6;
        gift.scale.setScalar(1.22 * (1 - 0.05 * Math.sin(t * Math.PI)));
      }, { e: (t) => t });
      after(0.95, () => {
        tween(1.1, (t) => {
          sizeTed(1.25 + 0.5 * t); teddy.position.x = -0.47 - 0.2 * t;
          teddy.position.y = 0.75 + 0.35 * t + Math.sin(Math.min(1, t) * Math.PI) * 0.8;
        }, { e: ease.back });
        act.push = 0; act.happy = 0; act.look = 0;
        doing(0.3, (t) => { act.peek = 1 - t; act.cheer = t; });
        doing(1.1, (t) => { act.air = Math.sin(t * Math.PI); }, { done: land });
        // two happy jumps while everything flies around him
        doing(1.3, (t) => { const u = Math.abs(Math.sin(t * Math.PI * 2)); teddy.position.y = 1.1 + u * 0.24; act.air = u * 0.7; act.squash = (1 - u) * 0.35 * Math.sin(t * Math.PI); }, { delay: 1.2 });
        tween(1.4, (t) => { glow.material.opacity = 0.9 - 0.6 * t; glowLight.intensity = 2.6 - 1.4 * t; });
        tween(0.7, (t) => { punch = Math.sin(t * Math.PI) * 0.09; });
        closed.forEach((m) => { m.visible = false; });
        sides.forEach(({ turn, hinge }, i) => { turn.visible = true; tween(0.8, (t) => { hinge.rotation.x = 0.46 * t; }, { delay: 0.04 * i, e: ease.back }); });
        const x0 = lid.position.x, y0 = lid.position.y, z0 = lid.position.z, rx = lid.rotation.x;
        tween(1.1, (t) => { lid.position.set(x0 - 1.6 * t, y0 + 7 * t, z0 - 3 * t); lid.rotation.x = rx - 5 * t; lid.rotation.z = 0.1 + 3 * t; }, { done: () => { lid.visible = false; } });
        tween(1.1, (t) => { burst.material.opacity = Math.max(0, t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85); burst.scale.setScalar(1 + 8 * t); });
        tween(1.3, (t) => { ring.material.opacity = 0.9 * (1 - t); ring.scale.setScalar(1 + 1.9 * t); });
        photosOut();
        if (!still) { pop(56, 8); after(0.35, () => pop(24, 7)); }
      });
      after(2.25, done);       // lid gone and all four sides down
      after(4.6, () => {       // once Teddy has moved, the letter floats up out of the empty box
        envelope.visible = true;
        tween(1.1, (t) => {
          envelope.position.set(ENV_AT.x * t, 0.9 + (ENV_AT.y - 0.9) * t, ENV_AT.z * t);
          envelope.scale.setScalar(Math.max(0.001, t));
          post.rotation.y = (1 - t) * Math.PI * 2;
        }, { e: ease.back });
      });
      // then Teddy hops down and stands by his desk calendar
      after(3.9, () => {
        photosDown();
        const from = teddy.position.clone(), to = new T.Vector3(-1.4 / 1.22, 0.1, 2.0 / 1.22);
        const small = 0.66, bx = 0, bz = -0.62;
        tween(0.8, (t) => {
          const k = 1 + (small - 1) * t;
          sides.forEach(({ turn, hinge }) => { turn.scale.setScalar(k); turn.position.set(bx * t, 0, bz * t); hinge.rotation.x = 0.46 - 0.3 * t; });
          floor.scale.setScalar(k); floor.position.set(bx * t, 0.08, bz * t);
          bands.forEach((b) => { b.scale.setScalar(Math.max(0.001, 1 - t)); });
          giftShade.scale.setScalar(k); giftShade.position.set(bx * 1.22 * t, 0.008, bz * 1.22 * t);
        }, { e: ease.io });
        const k0 = teddy.scale.x / 0.458, k1 = TED;
        doing(0.3, (t) => { act.squash = Math.sin(t * Math.PI) * 0.7; });
        tween(0.85, (t) => {
          teddy.position.lerpVectors(from, to, t);
          teddy.position.y += Math.sin(Math.PI * t) * 1.1;
          sizeTed(k0 + (k1 - k0) * t);
          act.air = Math.sin(Math.PI * t); act.cheer = 1 - t;
          teddy.rotation.y = -Math.sin(Math.PI * t) * 0.5;
        }, { e: ease.io, delay: 0.16, done: () => { land(); hello(0.4); after(0.95, () => { herWave = now; SFX.toy('teddy'); }); after(0.4, () => SFX.toy('teddy')); } });
        cal.scale.setScalar(0.001);        // start tiny: it used to flash at full size before popping up
        after(0.55, () => {
          cal.visible = true;
          SFX.toy('cal');
          tween(0.7, (t) => { cal.scale.setScalar(Math.max(0.001, CAL * t)); }, { e: ease.back });
        });
        // the front flowers and the gift tag make room
        const sizes = frontFlowers.map((f) => f.scale.x);
        tween(0.45, (t) => {
          frontFlowers.forEach((f, i) => { const k = Math.max(0.001, sizes[i] * (1 - t)); f.scale.set(k, k, 1); });
          tag.scale.setScalar(Math.max(0.001, 1 - t));
        }, { done: () => { tag.visible = false; } });
        tween(1, (t) => { near = t; }, { e: ease.io });
        after(still ? 1.0 : 3.0, ready);     // time for the wave before the page is torn
      });
      return 2400;
    }

    // the crown leaves the flying lid, loops through the air and settles on her head
    const PERCH = new T.Vector3(-0.2, 1.1, 0.12), PERCH_SIZE = 0.78, PERCH_TILT = 0.24;
    function crownToHer(delay) {
      const p0 = new T.Vector3(), p1 = new T.Vector3(), s0 = new T.Vector3(), q0 = new T.Quaternion(), q1 = new T.Quaternion(), qg = new T.Quaternion(), ws = new T.Vector3();
      const spin = new T.Quaternion(), UP = new T.Vector3(0, 1, 0);
      after(delay - 0.02, () => {
        gift.updateWorldMatrix(true, true);
        gift.attach(crown);
        p0.copy(crown.position); q0.copy(crown.quaternion); s0.copy(crown.scale);
      });
      doing(1.05, (t) => {
        gift.updateWorldMatrix(true, true);
        p1.copy(PERCH); her.head.localToWorld(p1); gift.worldToLocal(p1);
        her.head.getWorldQuaternion(q1); gift.getWorldQuaternion(qg); q1.premultiply(qg.invert());
        q1.multiply(spin.setFromEuler(new T.Euler(0, 0, PERCH_TILT)));
        const k = ease.io(t);
        crown.position.lerpVectors(p0, p1, k);
        crown.position.y += Math.sin(Math.PI * t) * 1.25;
        crown.position.z += Math.sin(Math.PI * t) * 0.45;
        crown.quaternion.copy(q0).slerp(q1, k);
        crown.quaternion.multiply(spin.setFromAxisAngle(UP, k * Math.PI * 4));
        const size = her.head.getWorldScale(ws).x / gift.scale.x * PERCH_SIZE;
        crown.scale.setScalar(s0.x + (size - s0.x) * k);
      }, { delay, done: () => {
        her.head.add(crown);
        crown.position.copy(PERCH); crown.rotation.set(0, 0, PERCH_TILT); crown.scale.setScalar(PERCH_SIZE);
        gift.updateWorldMatrix(true, true);
        p1.copy(PERCH); her.head.localToWorld(p1); gift.worldToLocal(p1);
        p1.y += 0.25; hearts(p1, 5, 1.3); SFX.toy('lamp');
        doing(0.45, (t) => { const u = Math.sin(t * Math.PI * 2) * (1 - t); crown.position.y = PERCH.y + Math.max(0, u) * 0.16; crown.scale.set(PERCH_SIZE * (1 + u * 0.12), PERCH_SIZE * (1 - u * 0.2), PERCH_SIZE * (1 + u * 0.12)); });
      } });
    }

    // Teddy leans over and pulls the last page of the year off
    function tear() {
      const x0 = teddy.position.x, y0 = teddy.position.y, rx = flip.rotation.x;
      leafFrom = -1;
      tween(0.75, (t) => {
        const bend = Math.sin(Math.PI * Math.min(1, t));
        teddy.position.x = x0 + bend * 0.2;
        teddy.position.y = y0 + Math.sin(Math.PI * t) * 0.16;
        lean = -0.12 * bend; act.reach = bend; act.step = Math.sin(Math.PI * 4 * t) * 0.6;
      }, { e: ease.io });
      doing(1.2, (t) => { const u = Math.abs(Math.sin(t * Math.PI * 2)); act.cheer = Math.sin(t * Math.PI); act.air = u * 0.5; teddy.position.y = y0 + u * 0.16; }, { delay: 1.1, done: () => { act.cheer = 0; act.air = 0; land(); after(0.5, love); } });
      tween(1.0, (t) => {
        flip.position.set(t * 0.55 - t * t * 0.1, -0.16 + t * 0.5 - t * t * 2.1, 0.062 + Math.sin(t * Math.PI * 0.5) * 0.7);
        flip.rotation.set(rx * (1 - t) - 0.5 * t, 0.3 * t, -1.35 * t);
        oldSheet.material.opacity = t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4;
      }, { delay: 0.22, e: (t) => t, done: () => { flip.visible = false; } });
    }
    // where on the screen the calendar is, for the confetti
    const calSpot = () => {
      v.set(0, 0.95, 0); cal.localToWorld(v); v.project(camera);
      return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight];
    };

    const flowerSizes = frontFlowers.map((f) => f.scale.x);

    // remember how everything started, so it can be wrapped again
    const start = [];
    gift.traverse((o) => start.push([o, o.position.clone(), o.rotation.clone(), o.scale.clone(), o.visible]));
    function reset() {
      tweens = []; punch = 0; near = 0; lean = 0;
      envelope.visible = false; keyG.visible = false; keyArm = 0; keyPop = 0;
      giftShade.scale.setScalar(1); giftShade.position.set(0, 0.008, 0);
      her.calm(); trail = []; herWave = null; story = false; carry = 0; kissHeart.visible = false;
      for (const n in herAct) delete herAct[n];
      asleep = false; starAt = 0; if (comet) { comet.remove(); comet = null; }
      bear.calm(); act.lift = 0; teddy.rotation.set(0, 0, 0);
      cal.visible = false; cal.scale.setScalar(1); cal.position.z = 2.45;
      frontFlowers.forEach((f, i) => { f.scale.set(flowerSizes[i], flowerSizes[i], 1); });
      leaf.rotation.x = 0;
      flip.visible = true; flip.position.set(0, -0.16, 0.062); flip.rotation.set(0, 0, 0); oldSheet.material.opacity = 1;
      bits.splice(0).forEach((b) => world.remove(b.obj));
      loops.forEach((l) => l.userData.pull(0));
      lid.add(crown);                       // back on the gift for the next time
      start.forEach(([o, p, r, s, v]) => { o.position.copy(p); o.rotation.copy(r); o.scale.copy(s); o.visible = v; });
      glow.material.opacity = 0; glowLight.intensity = 0;
      burst.material.opacity = 0; ring.material.opacity = 0; ring.scale.setScalar(1);
      minute = -3; drawClock(minute);
    }

    /* ---- camera and touch ---- */
    let dist = 20;
    const aim = new T.Vector3(0, 1.35, 0);
    function size() {
      const w = window.innerWidth, h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const half = Math.tan((camera.fov / 2) * Math.PI / 180);
      const sideways = w > h && h < 520;     // the headline moves to the side, so come closer
      dist = sideways ? Math.max(3.7 / half, 7.6 / (half * camera.aspect)) : Math.max(3.44 / (half * camera.aspect), 5.55 / half);
      // nudge the picture down so the headline has its own room
      camera.setViewOffset(w, h, 0, -h * (w < h ? 0.055 : sideways ? 0.04 : 0.06), w, h);
      camera.updateProjectionMatrix();
    }
    addEventListener('resize', size);
    size();

    let spin = 0, held = null;
    const el = renderer.domElement;
    addEventListener('pointerdown', () => { touched = now; });
    el.addEventListener('pointerdown', (e) => { held = { x: e.clientX, y: e.clientY, s: spin, moved: false }; try { el.setPointerCapture(e.pointerId); } catch (err) { /* drag still works */ } });
    el.addEventListener('pointermove', (e) => {
      if (!held) return;
      if (Math.hypot(e.clientX - held.x, e.clientY - held.y) > 10) held.moved = true;
      const most = stage === 3 ? 0.32 : 0.7;
      if (held.moved) spin = Math.max(-most, Math.min(most, held.s + (e.clientX - held.x) * 0.006));
    });
    el.addEventListener('pointerup', (e) => { if (held && !held.moved) { if (onKey(e.clientX, e.clientY)) { wake(); openGallery(); } else if (onEnvelope(e.clientX, e.clientY)) openLetter(); else if (wish(e.clientX, e.clientY)) { /* star caught */ } else if (wake()) { /* good morning */ } else if (stage === 3) poke(e.clientX, e.clientY); else next(); } held = null; });
    el.addEventListener('pointermove', (e) => { el.style.cursor = stage < 3 || onEnvelope(e.clientX, e.clientY) || onKey(e.clientX, e.clientY) ? 'pointer' : 'grab'; });
    el.addEventListener('pointercancel', () => { held = null; });

    /* ---- every toy has a small life of its own, and a bigger move when it is tapped ---- */
    const toys = { teddy, girl, cal, snowman, lamp, clock, tree };
    const hit = {};                       // when each toy was last tapped
    function poke(x, y) {
      if (!calReady) return;
      ray.setFromCamera({ x: (x / window.innerWidth) * 2 - 1, y: 1 - (y / window.innerHeight) * 2 }, camera);
      const first = (name) => { const h = toys[name].visible ? ray.intersectObject(toys[name], true) : []; return h.length ? h[0].distance : Infinity; };
      const near = Object.keys(toys).map((n) => [first(n), n]).sort((a, b) => a[0] - b[0])[0];
      if (near[0] === Infinity) return;
      hit[near[1]] = now;
      if (story) return;
      if (near[1] === 'teddy' && !act.wave) hello();
      if (near[1] === 'girl' && carry === 1 && act.pair === 1) {
        story = true;
        doing(0.3, (t) => { act.pair = 1 - t; });
        const end = kiss(0.3);
        doing(0.5, (t) => { act.pair = ease.io(t); }, { delay: end, done: () => { story = false; } });
      }     // tap her for another kiss
      SFX.toy(near[1]);
    }
    const hop = (name, h) => { const t = (now - (hit[name] ?? -9)) / 0.9; return t < 1 ? Math.abs(Math.sin(t * Math.PI * 2)) * (1 - t) * h : 0; };
    const shake = (name, k) => { const t = (now - (hit[name] ?? -9)) / 1.3; return t < 1 ? Math.sin(t * Math.PI * 7) * (1 - t) * k : 0; };
    // 0 most of the time, then one smooth 0-1-0 swell every few seconds
    const now_and_then = (every, long, offset) => { const t = ((now + offset) % every) / long; return t < 1 ? Math.sin(t * Math.PI) : 0; };
    function live() {
      // clock tower: rocks tick, tock with the gold hand
      const sec = Math.floor(now), p = Math.min(1, (now - sec) / 0.28), snap = ease.back(p), side = sec % 2 ? 1 : -1;
      clock.rotation.z = side * 0.034 * (2 * snap - 1) + shake('clock', 0.09);
      clock.position.y = hop('clock', 0.34);
      tick.visible = minute < 0;          // at midnight only the two hands show, both on 12
      tick.rotation.z = -((sec - 1 + snap) % 60) * Math.PI / 30;
      // snowman: bobs, tilts his head, and waves hello
      const wave = Math.min(1, now_and_then(4.2, 1.9, 1) * 1.6), poked = (now - (hit.snowman ?? -9)) < 1.3 ? 1 : 0;
      const w = Math.max(wave, poked), squash = Math.sin(now * 2.4) * 0.018;
      snowman.scale.set(0.98 * (1 - squash), 0.98 * (1 + squash), 0.98 * (1 - squash));
      snowman.position.y = hop('snowman', 0.36);
      head.rotation.set(0, Math.sin(now * 0.8) * 0.22, Math.sin(now * 1.2) * 0.1 + w * 0.08);
      arms[0].rotation.z = -w * (0.75 + Math.sin(now * 13) * 0.32) + Math.sin(now * 2.4) * 0.06;
      arms[1].rotation.z = poked * (0.75 + Math.sin(now * 13) * 0.32) - Math.sin(now * 2.4) * 0.06;
      // lamp post: leans in the wind, its light breathes and winks
      lamp.rotation.z = Math.sin(now * 1.1) * 0.028 + shake('lamp', 0.08);
      lamp.position.y = hop('lamp', 0.22);
      const c = (now + 2) % 6.5, wink = c < 0.12 || (c > 0.24 && c < 0.34) ? 0.25 : 1;
      const light = (0.86 + Math.sin(now * 2.1) * 0.14) * wink * (1 + hop('lamp', 1.3));
      lampGlow.material.opacity = 0.6 * light;
      lampGlow.scale.setScalar(1.5 * (0.92 + 0.1 * light));
      lampLight.intensity = 0.62 * light;
      // tree: sways while the star twists
      tree.rotation.z = Math.sin(now * 0.9 + 1) * 0.022 + shake('tree', 0.07);
      tree.position.y = hop('tree', 0.2);
      treeStar.rotation.y = Math.sin(now * 1.6) * 0.65;
      // calendar: rocks a little, and the wind lifts the page
      if (cal.visible) {
        cal.rotation.z = Math.sin(now * 1.7) * 0.022 + shake('cal', 0.09);
        cal.position.y = 0.05 + hop('cal', 0.34);
        const gust = now_and_then(3.6, 1.5, 0) * (0.24 + Math.sin(now * 11) * 0.05) + Math.abs(shake('cal', 0.3));
        // only the page on top may lift; January stays flat until December is gone
        if (flip.visible) { leaf.rotation.x = 0; if (!torn) flip.rotation.x = -gust * 0.6; }
        else { if (leafFrom < 0) leafFrom = now; leaf.rotation.x = -gust * Math.min(1, (now - leafFrom) / 1.2); }
      }
      // Teddy: breathes, and does a happy little bounce
      if (calReady) {
        const t = (now % 5) / 0.95, b = t < 1 ? Math.abs(Math.sin(t * Math.PI * 2)) * (1 - t * 0.45) : 0;
        const busy = story || act.pair || act.wave || act.cheer || act.reach ? 0 : 1;
        bear.root.position.y = b * 0.13 * busy + hop('teddy', 0.45);
        if (busy) act.step = Math.sin(now * 2.2) * 0.12;   // shifts from foot to foot
      }
    }

    let leafFrom = -1;
    let last = 0, slow = 0, seen = 0;
    function frame(ms) {
      const dt = last ? Math.min((ms - last) / 1000, 0.05) : 0;
      // an older phone that cannot keep up gets a slightly softer picture instead of a jerky one
      if (seen < 90 && last) {
        seen += 1; slow += ms - last > 45 ? 1 : 0;
        if (seen === 90 && slow > 45) { renderer.setPixelRatio(1.25); bear.lite(); her.lite(); size(); }
      }
      last = ms; now += dt;

      const due = tweens; tweens = [];          // steps may queue new steps
      tweens = due.filter((w) => {
        if (now < w.t0) return true;
        const k = Math.min(1, (now - w.t0) / w.dur);
        w.fn(w.e(k));
        if (k >= 1 && w.done) w.done();
        return k < 1;
      }).concat(tweens);

      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i];
        b.age += dt;
        const slow = Math.exp(-b.drag * dt);
        b.vx *= slow; b.vz *= slow; b.vy = b.vy * slow - b.gravity * dt;
        b.obj.position.x += b.vx * dt; b.obj.position.y += b.vy * dt; b.obj.position.z += b.vz * dt;
        const left = Math.max(0, 1 - b.age / b.life);
        const k = b.size * Math.min(1, left * 2.4);
        b.obj.scale.set(k, k, 1);
        if (left <= 0) { world.remove(b.obj); b.obj.material.dispose(); bits.splice(i, 1); }
      }

      if (!still) {
        world.position.y = Math.sin(now * 0.9) * 0.07;
        snows.forEach((flakes, near) => {
          const p = flakes.geometry.attributes.position;
          for (let i = 0; i < p.count; i++) {
            let y = p.getY(i) - dt * (0.28 + (i % 6) * 0.045 + near * 0.12);
            let x = p.getX(i) + Math.sin(now * 0.8 + i) * dt * 0.22;
            if (y < -8) { y = 11; x = rand(-spread, spread); }
            p.setY(i, y);
            p.setX(i, x);
          }
          p.needsUpdate = true;
        });
        bulbs.forEach((b, i) => { b.material.opacity = 0.35 + 0.3 * (0.5 + 0.5 * Math.sin(now * 2.4 + i * 1.7)); });
        if (stage === 0) {
          // the gift gives a little hop now and then, so she knows to tap it
          const c = now % 2.8;
          gift.position.y = c < 0.5 ? Math.sin((c / 0.5) * Math.PI) * 0.14 : 0;
          gift.rotation.z = c < 0.5 ? Math.sin((c / 0.5) * Math.PI * 4) * 0.025 : 0;
          tag.rotation.z = Math.sin(now * 2) * 0.09;
        } else if (stage !== 3) { gift.position.y = 0; gift.rotation.z = 0; }
        else gift.position.y = 0;
        teddy.rotation.z = stage === 3 ? lean + shake('teddy', 0.06) : 0;
        bear.root.position.y = 0;
        if (story) bear.root.position.y += act.lift || 0;
        follow();
        her.root.position.y = calReady && !act.pair ? Math.max(0, Math.sin(((now + 2.2) % 5) / 0.95 * Math.PI * 2)) * ((now + 2.2) % 5 < 0.95 ? 0.11 : 0) + hop('girl', 0.45) : hop('girl', 0.2);
        sleepy(); shootingStar();
        if (calReady && !act.reach && !story && !asleep) { const g = now_and_then(6.5, 2.6, 0); act.look = g * 0.8; }     // they look at each other now and then
        bear.update(now); her.update(now + 1.7);
        holdBouquet(); holdKey();
        live();
      } else {
        // "Reduce Motion" phones: nothing sways, but she still has to be there, in the box and on the snow
        follow(); bear.update(0); her.update(0); holdBouquet(); holdKey();
      }

      if (envelope.visible && !still) {
        post.position.y = Math.sin(now * 2.1) * 0.07;
        post.rotation.z = Math.sin(now * 1.6) * 0.07;
        post.scale.setScalar(1 + Math.max(0, Math.sin(now * 3.4)) * 0.05);     // one heartbeat for both
      }
      cal.rotation.y = -0.03 - world.rotation.y * 0.75;
      world.rotation.y += (spin + (still ? 0 : Math.sin(now * 0.35) * 0.09) - world.rotation.y) * 0.12;
      const back = dist * (1 - punch) * (1 - 0.025 * near), lookY = aim.y - 0.55 * near;
      camera.position.set(0, lookY + back * 0.4, back * 0.92);
      camera.lookAt(aim.x, lookY, near * 0.9);
      renderer.render(scene, camera);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    const v = new T.Vector3();
    const spot = () => {
      v.set(0, H * 1.22 + 0.3, 0).project(camera);
      return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight];
    };

    // where the envelope is on the screen, and how wide it looks
    const envSpot = () => {
      const a = new T.Vector3(-0.66, 0, 0), b = new T.Vector3(0.66, 0, 0);
      [a, b].forEach((p) => { post.localToWorld(p); p.project(camera); });
      return [((a.x + b.x) / 2 + 1) / 2 * innerWidth, (1 - (a.y + b.y) / 2) / 2 * innerHeight, Math.max(20, Math.abs(b.x - a.x) / 2 * innerWidth)];
    };
    const envShow = (on) => { post.visible = on; hint.visible = on; halo.visible = on; };
    three = { play, reset, spot, tear, calSpot, envSpot, envShow };
    document.documentElement.dataset.ready = '1';
    requestAnimationFrame(() => requestAnimationFrame(() => { picture(false); if (tapped) next(); }));
  }

  words(); buttons();
  if (document.fonts) document.fonts.load('400 40px "Cherry Bomb One"').catch(() => {});
  build().catch((e) => {
    console.error(e);
    gaveUp = true; three = null; picture(true);
    $('stage').onclick = next;
    document.documentElement.dataset.ready = 'flat';
    if (tapped) next();
  });
})();
