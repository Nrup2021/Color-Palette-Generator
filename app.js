(() => {
  const swatches = document.querySelector('#swatches');
  const generateButton = document.querySelector('#generate');
  const copyAllButton = document.querySelector('#copy-all');
  const toast = document.querySelector('#toast');
  const label = document.querySelector('#palette-label');
  const colorNames = ['Rose','Coral','Apricot','Butter','Lime','Sage','Mint','Teal','Sky','Denim','Lilac','Violet','Berry','Clay','Sand'];
  const initialColors = ['#E78672','#F3B786','#F2D884','#BDD17A','#71968A'];
  let colors = initialColors.map((hex, index) => ({ hex, locked: false, name: colorNames[[1,2,3,5,7][index]] }));
  let toastTimer;

  function randomHex() {
    return `#${Math.floor(Math.random() * 0x1000000).toString(16).padStart(6, '0').toUpperCase()}`;
  }
  function readableText(hex) {
    const [r,g,b] = hex.slice(1).match(/.{2}/g).map(v => parseInt(v,16));
    return (r*299 + g*587 + b*114) / 1000 > 150 ? '#20211F' : '#FFFFFF';
  }
  function render() {
    swatches.innerHTML = '';
    colors.forEach((color, index) => {
      const tile = document.createElement('article');
      tile.className = 'swatch';
      tile.style.backgroundColor = color.hex;
      tile.setAttribute('aria-label', `Color ${index+1}: ${color.hex}${color.locked ? ', locked' : ''}`);
      tile.innerHTML = `<div class="swatch-actions"><button class="icon-button lock-button ${color.locked?'is-locked':''}" type="button" aria-label="${color.locked?'Unlock':'Lock'} ${color.hex}" aria-pressed="${color.locked}">${color.locked?'◆':'◇'}</button><button class="icon-button tile-copy" type="button" aria-label="Copy ${color.hex}" title="Copy HEX">▣</button></div><div><button class="hex-button" type="button" aria-label="Copy HEX code ${color.hex}">${color.hex}</button><div class="swatch-name">${color.name}</div></div>`;
      tile.querySelector('.lock-button').addEventListener('click', () => { color.locked = !color.locked; render(); });
      tile.querySelector('.tile-copy').addEventListener('click', () => copy(color.hex, `${color.hex} copied`));
      tile.querySelector('.hex-button').addEventListener('click', () => copy(color.hex, `${color.hex} copied`));
      swatches.append(tile);
    });
  }
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 1800);
  }
  async function copy(text, message) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(message);
    } catch (error) {
      const field = document.createElement('textarea');
      field.value = text;
      field.style.position = 'fixed'; field.style.opacity = '0';
      document.body.append(field); field.select();
      const copied = document.execCommand('copy'); field.remove();
      showToast(copied ? message : 'Copy was unavailable');
    }
  }
  function generate() {
    let generated = 0;
    colors = colors.map(color => {
      if (color.locked) return color;
      generated++;
      const hex = randomHex();
      const name = colorNames[Math.floor(Math.random() * colorNames.length)];
      return { hex, name, locked: false };
    });
    label.textContent = generated === 0 ? 'All colors are locked' : 'A fresh palette';
    render();
  }
  generateButton.addEventListener('click', generate);
  copyAllButton.addEventListener('click', () => copy(colors.map(color => color.hex).join(', '), 'Palette copied to clipboard'));
  document.addEventListener('keydown', event => {
    if (event.code === 'Space' && !event.repeat && !['INPUT','TEXTAREA','BUTTON'].includes(document.activeElement.tagName)) {
      event.preventDefault(); generate();
    }
  });
  render();
})();
