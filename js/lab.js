import {court, hasMedia} from './court.js';
import {shots} from './ao2017.js';
import {copyText} from './site.js';

const button = document.querySelector('#copy');
button.onclick = () => copyText(button,document.querySelector('#prompt').textContent);
document.querySelector('#example-shot').innerHTML = hasMedia
  ? '<img src="/media/analysis.webp" alt="Federer’s angled forehand rated 92 out of 100" width="1600" height="720">'
  : court(shots[23]);
