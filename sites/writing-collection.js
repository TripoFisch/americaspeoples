// Search the server-rendered entries locally, including their object and source notes.
const entries = [...document.querySelectorAll('.writing-example')];
const search = document.querySelector('#writing-search');
const theme = document.querySelector('#writing-theme');
const language = document.querySelector('#writing-language');
const genre = document.querySelector('#writing-genre');
const region = document.querySelector('#writing-region');
const reset = document.querySelector('#writing-reset');
const result = document.querySelector('#writing-result-count');
const empty = document.querySelector('#writing-empty');

if (search && theme && language && genre && region && reset && result && empty) {
 const controls = [search, theme, language, genre, region];
 const params = new URLSearchParams(location.search);
 // Curated entry points share the same filters as the in-page controls.
 for (const select of [region, theme]) {
  const requested = params.get(select.id.slice('writing-'.length));
  if ([...select.options].some(option => option.value === requested)) select.value = requested;
 }
 const texts = entries.map(entry => entry.textContent.toLocaleLowerCase());
 const apply = () => {
  const words = search.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  let count = 0;
  entries.forEach((entry, index) => {
   const {writingLanguage, writingGenre, writingRegion, writingThemes} = entry.dataset;
   const show = (!language.value || writingLanguage === language.value)
    && (!genre.value || writingGenre === genre.value)
    && (!region.value || writingRegion.split(' ').includes(region.value))
    && (!theme.value || writingThemes.split(' ').includes(theme.value))
    && words.every(word => texts[index].includes(word));
   entry.hidden = !show;
   if (show) count++;
  });
  result.textContent = `${count} of ${entries.length} texts · originals and translations`;
  empty.hidden = count !== 0;
 };

 for (const control of controls) control.addEventListener('input', apply);
 reset.addEventListener('click', () => {
  for (const control of controls) control.value = '';
  apply();
  search.focus();
 });
 apply();
}
