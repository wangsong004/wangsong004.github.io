import { writeFile } from 'node:fs/promises';
import { readPublishedProjects } from '../static/project-library/community.js';

const projects = await readPublishedProjects({ token: process.env.GH_TOKEN });
const destination = new URL('../static/project-library/community-feed.json', import.meta.url);
await writeFile(destination, JSON.stringify([...projects.values()]) + '\n');
console.log(`Exported ${projects.size} approved projects.`);
