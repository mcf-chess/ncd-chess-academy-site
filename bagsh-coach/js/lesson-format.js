const counts = {
  left: 0,
  right: 0
};

const leftBar = document.getElementById('left');
const rightBar = document.getElementById('right');
const vsBadge = document.getElementById('vs');
const leftCount = document.getElementById('left-count');
const rightCount = document.getElementById('right-count');
const leftPercent = document.getElementById('left-percent');
const rightPercent = document.getElementById('right-percent');
const totalText = document.getElementById('total');

function rememberFormat(format) {
  journeyState.format = format;
  updateJourneyLinks();
}

function render() {
  const total = counts.left + counts.right;

  let leftWidth;
  if (total === 0) {
    leftWidth = 50;
  } else {
    leftWidth = counts.left / total * 100;
  }
  const rightWidth = 100 - leftWidth;

  leftBar.style.width = leftWidth + '%';
  rightBar.style.width = rightWidth + '%';

  vsBadge.style.left = 'clamp(24px, ' + leftWidth + '%, calc(100% - 24px))';

  const leftShown = Math.round(leftWidth);
  leftPercent.textContent = leftShown;
  rightPercent.textContent = 100 - leftShown;

  leftCount.textContent = counts.left;
  rightCount.textContent = counts.right;
  totalText.textContent = total;
}

function vote(side) {
  counts[side] = counts[side] + 1;
  render();
if (journeyState.format) rememberFormat(journeyState.format);
  rememberFormat(side === 'left' ? 'private' : 'group');
}

function reset() {
  counts.left = 0;
  counts.right = 0;
  render();
if (journeyState.format) rememberFormat(journeyState.format);
  rememberFormat(null);
}

document.querySelectorAll('.vote-btn').forEach(function (button) {
  button.addEventListener('click', function () {
    vote(button.dataset.side);
  });
});

document.getElementById('reset-btn').addEventListener('click', reset);

render();
if (journeyState.format) rememberFormat(journeyState.format);
