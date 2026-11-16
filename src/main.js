import '@fontsource/fredoka/latin-600.css';
import '@fontsource/figtree/latin-400.css';
import '@fontsource/figtree/latin-600.css';
import '@fontsource/bricolage-grotesque/latin-700.css';
import '@fontsource/source-sans-3/latin-400.css';
import '@fontsource/source-sans-3/latin-600.css';
import '@fontsource/fraunces/latin-700.css';
import '@fontsource/space-mono/latin-700.css';
import '@fontsource/ibm-plex-sans/latin-400.css';
import '@fontsource/ibm-plex-sans/latin-600.css';
import '@fontsource/caveat/latin-600.css';
import './styles/tokens.css';
import './styles/base.css';
import './sections/h1.css';
import { picker } from './ui/picker.js';
import { hero } from '../content/story.js';
import { mountH1 } from './sections/h1-famous-name.js';

const app = document.getElementById('app');
picker();

const cls = (b) => (b.src === 'placeholder' ? 'ph' : '');
const head = document.createElement('header');
head.className = 'hero wrap';
head.innerHTML = `
  <p class="kicker">Style check · one section of the story</p>
  <h1 class="${cls(hero.title)}">${hero.title.text}</h1>
  <p class="sub ${cls(hero.sub)}">${hero.sub.text}</p>
  <p class="hand">scroll to test hunch no. 1 ↓</p>`;
app.appendChild(head);

mountH1(app);
