export function say(location, message, mood = 'normal') {
  const guide = document.querySelector('#guide');
  guide.dataset.mood = mood;
  guide.querySelector('#where').textContent = 'Mira · ' + location;
  guide.querySelector('#words').textContent = message;
}
