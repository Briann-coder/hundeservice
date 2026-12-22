import fs from 'node:fs';
import path from 'node:path';
import TurndownService from 'turndown';

const turndown = new TurndownService({ headingStyle: 'atx' });

// Trage hier den Dateinamen deines neuen Exports ein:
const rawData = JSON.parse(fs.readFileSync('./tg036_menu.json', 'utf-8'));

// Das Tabellen-Objekt aus dem phpMyAdmin-JSON holen
const tableObj = rawData.find(item => item.type === 'table');
if (!tableObj || !Array.isArray(tableObj.data)) {
  console.error('Keine gültigen Tabellendaten im JSON gefunden!');
  process.exit(1);
}

// Nur die echten Beiträge von Hundeservice Todendorf (ID >= 66) filtern
const articles = tableObj.data.filter(article => Number(article.id) >= 66);

const outputDir = './src/content/posts';
fs.mkdirSync(outputDir, { recursive: true });

articles.forEach(article => {
  const htmlContent = `${article.introtext || ''}\n${article.fulltext || ''}`;

  // Joomla-Bildpfade bereinigen und kaputte mailto-Links reparieren
  const cleanHtml = htmlContent
    .replace(/src="\/?images\//g, 'src="/images/')
    .replace(/href="\/?images\//g, 'href="/images/')
    .replace(/mailto:%3Ca%20href=/g, 'mailto:maack111@aol.com')
    .replace(/mailto:&lt;a%20href=/g, 'mailto:maack111@aol.com');

  const markdown = turndown.turndown(cleanHtml);

  const frontmatter = [
    '---',
    `title: "${article.title.replace(/"/g, '\\"')}"`,
    `date: ${article.created.split(' ')[0]}`,
    `category: "${article.category || 'Allgemein'}"`,
    `description: "${(article.metadesc || '').replace(/"/g, '\\"')}"`,
    '---',
    ''
  ].join('\n');

  const fileName = `${article.alias || article.id}.md`;
  fs.writeFileSync(path.join(outputDir, fileName), frontmatter + markdown, 'utf-8');
});

console.log(`${articles.length} Beiträge erfolgreich unter ${outputDir} erstellt!`);


