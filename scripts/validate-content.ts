import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCourseScript } from '../src/lib/courseScript';
import { parseSketchBoardJson } from '../src/lib/sketchBoard';

const contentRoot = fileURLToPath(
  new URL('../public/content/courses/', import.meta.url),
);

async function validateContent(): Promise<void> {
  const entries = await readdir(contentRoot, { withFileTypes: true });
  const courseDirectories = entries.filter((entry) => entry.isDirectory());
  const errors: string[] = [];
  let validatedSlides = 0;
  let validatedBoards = 0;

  if (courseDirectories.length === 0) {
    console.error(`Aucun cours trouvé dans ${contentRoot}`);
    process.exitCode = 1;
    return;
  }

  for (const directory of courseDirectories) {
    const courseId = directory.name;
    const courseDir = path.join(contentRoot, courseId);
    const scriptPath = path.join(courseDir, 'script.json');

    let rawScript: unknown;
    try {
      rawScript = JSON.parse(await readFile(scriptPath, 'utf8'));
    } catch (error) {
      errors.push(
        `${courseId}/script.json : lecture ou JSON invalide (${error instanceof Error ? error.message : 'erreur inconnue'}).`,
      );
      continue;
    }

    const parsedScript = parseCourseScript(rawScript, courseId);
    if (!parsedScript.ok) {
      errors.push(`${courseId}/script.json : ${parsedScript.error}`);
      continue;
    }

    for (const slide of parsedScript.script.slides) {
      validatedSlides += 1;
      const boardPath = path.resolve(courseDir, slide.board);
      const relativeBoardPath = path.relative(courseDir, boardPath);

      if (
        relativeBoardPath.startsWith('..') ||
        path.isAbsolute(relativeBoardPath)
      ) {
        errors.push(
          `${courseId}/script.json : la planche « ${slide.board} » sort du dossier du cours.`,
        );
        continue;
      }

      let boardText: string;
      try {
        boardText = await readFile(boardPath, 'utf8');
      } catch {
        errors.push(
          `${courseId}/script.json : planche introuvable « ${slide.board} ».`,
        );
        continue;
      }

      const parsedBoard = parseSketchBoardJson(boardText);
      if (!parsedBoard.ok) {
        errors.push(`${courseId}/${slide.board} : ${parsedBoard.error}`);
        continue;
      }

      validatedBoards += 1;
    }

    console.log(
      `✓ ${courseId} · ${parsedScript.script.slides.length} diapositive(s)`,
    );
  }

  if (errors.length > 0) {
    console.error('\nErreurs de contenu :');
    for (const error of errors) {
      console.error(`  - ${error}`);
    }
    process.exitCode = 1;
    return;
  }

  console.log(
    `\nContenu valide : ${courseDirectories.length} cours, ${validatedSlides} diapositives, ${validatedBoards} planches.`,
  );
}

validateContent().catch((error) => {
  console.error('Validation du contenu impossible :', error);
  process.exitCode = 1;
});
