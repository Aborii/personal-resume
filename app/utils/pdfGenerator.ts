import { jsPDF } from "jspdf";
import type { ResumeData } from "../types/resume-data";
import { parseTextForFormatting } from "./textFormatter";

// Colors
const COLORS = {
  headerBackground: { r: 5, g: 46, b: 22 }, // slate-800 to emerald-900 blend
  white: { r: 255, g: 255, b: 255 },
  gray200: { r: 229, g: 231, b: 235 },
  gray600: { r: 100, g: 100, b: 100 },
  gray700: { r: 55, g: 65, b: 81 },
  gray800: { r: 31, g: 41, b: 55 },
  gray900: { r: 17, g: 24, b: 39 },
  green500: { r: 5, g: 150, b: 105 },
  black: { r: 0, g: 0, b: 0 },
  mutedGray: { r: 47, g: 79, b: 79 }, // #2F4F4F for title
  mutedGreen: { r: 46, g: 125, b: 90 }, // #2E7D5A alternative muted green
} as const;

// Special characters
const CHARS = {
  bullet: "•",
  pipe: "|",
} as const;

// Font sizes and line heights
const TYPOGRAPHY = {
  headerName: { size: 26, lineHeight: 8 },
  headerTitle: { size: 11, lineHeight: 6 },
  headerInfo: { size: 9.5, lineHeight: 5.5 },
  headerContact: { size: 9.5, lineHeight: 5.5 },
  sectionTitle: { size: 13, lineHeight: 8 },
  subsectionTitle: { size: 11, lineHeight: 5 },
  bodyLarge: { size: 10, lineHeight: 4.5 },
  bodyNormal: { size: 10, lineHeight: 4 },
  bodySmall: { size: 9, lineHeight: 4.2 },
  summaryLineHeight: { size: 10, lineHeight: 5.5 }, // Increased spacing for summary
} as const;

// Layout constants
const LAYOUT = {
  pageMargin: 14,
  initialYPosition: 15,
  headerHeight: 45,
  headerNameY: 20,
  headerTitleY: 29,
  headerContactY: 36,
  headerLinksY: 42,
  headerEndY: 52,
  sectionTitleUnderlineY: 2,
  sectionTitleUnderlineWidth: 0.8,
  sectionTitleBottomSpacing: 6,
  sectionTitleRequiredSpace: 12,
  bulletIndent: 5,
  categorySpacing: 2,
  skillMinLineHeight: 5,
  skillCategorySpacing: 1,
  experienceTitleSpacing: 5,
  experienceCompanySpacing: 4,
  experienceLocationSpacing: 5,
  experienceBlockSpacing: 3,
  experienceEndSpacing: 5,
  projectNameUrlSpacing: 3,
  projectNameSpacing: 5,
  projectDescriptionSpacing: 5,
  projectBlockSpacing: 3,
  projectEndSpacing: 5,
  educationDegreeSpacing: 5,
  educationSchoolSpacing: 4,
  educationLocationSpacing: 4,
  educationGpaSpacing: 7,
  achievementSpacing: 1,
  achievementEndSpacing: 3,
  summaryEndSpacing: 5,
  experienceHeightBase: 14, // 5 + 4 + 5
  projectHeightBase: 10,
  sectionTitleExtraSpace: 15,
} as const;

type PDFContext = {
  doc: jsPDF;
  pageWidth: number;
  pageHeight: number;
  margin: number;
  yPosition: number;
};

// Helper function to check and add page breaks
const checkPageBreak = (ctx: PDFContext, requiredSpace: number): boolean => {
  if (ctx.yPosition + requiredSpace > ctx.pageHeight - ctx.margin) {
    ctx.doc.addPage();
    ctx.yPosition = ctx.margin;
    return true;
  }
  return false;
};

// Helper function to add section title
const addSectionTitle = (ctx: PDFContext, title: string): void => {
  checkPageBreak(ctx, LAYOUT.sectionTitleRequiredSpace);
  ctx.doc.setFontSize(TYPOGRAPHY.sectionTitle.size);
  ctx.doc.setFont("helvetica", "bold");
  ctx.doc.setTextColor(COLORS.gray900.r, COLORS.gray900.g, COLORS.gray900.b);
  // Small caps effect for section titles - uppercase with slightly smaller font for professional look
  ctx.doc.text(title.toUpperCase(), ctx.margin, ctx.yPosition);
  ctx.yPosition += LAYOUT.sectionTitleUnderlineY;
  ctx.doc.setDrawColor(COLORS.gray800.r, COLORS.gray800.g, COLORS.gray800.b);
  ctx.doc.setLineWidth(LAYOUT.sectionTitleUnderlineWidth);
  ctx.doc.line(ctx.margin, ctx.yPosition, ctx.pageWidth - ctx.margin, ctx.yPosition);
  ctx.yPosition += LAYOUT.sectionTitleBottomSpacing;
};

// Draws a centered line as one run of text (so every viewer spaces it exactly as
// before) and lays a clickable area over each part that carries a url
const drawCenteredParts = (ctx: PDFContext, parts: Array<{ text: string; url?: string }>, y: number): void => {
  const line = parts.map((part) => part.text).join("");
  ctx.doc.text(line, ctx.pageWidth / 2, y, { align: "center" });

  const height = ctx.doc.getFontSize() / ctx.doc.internal.scaleFactor;
  let x = ctx.pageWidth / 2 - ctx.doc.getTextWidth(line) / 2;
  parts.forEach((part) => {
    const width = ctx.doc.getTextWidth(part.text);
    // y is the baseline; the box spans from cap height down past the descenders
    if (part.url) ctx.doc.link(x, y - height * 0.8, width, height, { url: part.url });
    x += width;
  });
};

// Render header section
const renderHeader = (ctx: PDFContext, personalInfo: ResumeData["personalInfo"]): void => {
  // Name in large bold text - pure black, centered
  ctx.doc.setTextColor(COLORS.black.r, COLORS.black.g, COLORS.black.b);
  ctx.doc.setFontSize(TYPOGRAPHY.headerName.size);
  ctx.doc.setFont("helvetica", "bold");
  ctx.doc.text(personalInfo.name, ctx.pageWidth / 2, LAYOUT.headerNameY, { align: "center" });

  // Title - muted dark gray, centered
  ctx.doc.setFontSize(TYPOGRAPHY.headerTitle.size);
  ctx.doc.setFont("helvetica", "normal");
  ctx.doc.setTextColor(COLORS.gray900.r, COLORS.gray900.g, COLORS.gray900.b);
  ctx.doc.text(personalInfo.title, ctx.pageWidth / 2, LAYOUT.headerTitleY, { align: "center" });

  // Contact info line 1: Location | Phone | Email
  ctx.doc.setFontSize(TYPOGRAPHY.headerContact.size);
  ctx.doc.setTextColor(COLORS.gray700.r, COLORS.gray700.g, COLORS.gray700.b);
  const sep = ` ${CHARS.pipe} `;
  drawCenteredParts(
    ctx,
    [
      { text: personalInfo.location },
      { text: sep },
      { text: personalInfo.phone, url: `tel:${personalInfo.phone.replace(/[^+\d]/g, "")}` },
      { text: sep },
      { text: personalInfo.email, url: `mailto:${personalInfo.email}` },
    ],
    LAYOUT.headerContactY,
  );

  // Links
  const { linkedin, github, portfolio } = personalInfo.links;
  drawCenteredParts(
    ctx,
    [
      { text: "LinkedIn: " },
      { text: linkedin, url: linkedin },
      { text: sep },
      { text: "GitHub: " },
      { text: github, url: github },
      { text: sep },
      { text: "Portfolio: " },
      { text: portfolio, url: portfolio },
    ],
    LAYOUT.headerLinksY,
  );

  ctx.yPosition = LAYOUT.headerEndY;
};

// Render professional summary section
const renderSummary = (ctx: PDFContext, summary: string): void => {
  addSectionTitle(ctx, "PROFESSIONAL SUMMARY");
  ctx.doc.setFontSize(TYPOGRAPHY.summaryLineHeight.size);
  ctx.doc.setTextColor(COLORS.black.r, COLORS.black.g, COLORS.black.b);

  // Parse full text first to preserve spaces
  const segments = parseTextForFormatting(summary);
  const maxWidth = ctx.pageWidth - 2 * ctx.margin;
  let xPosition = ctx.margin;

  segments.forEach((segment) => {
    // Split segment into words to handle wrapping
    const words = segment.text.split(" ");
    const fontStyle = segment.bold ? "bold" : "normal";
    ctx.doc.setFont("helvetica", fontStyle);

    words.forEach((word, wordIndex) => {
      const isLastWord = wordIndex === words.length - 1;
      const textToRender = word;
      const spaceToRender = isLastWord ? "" : " ";
      const wordWidth = ctx.doc.getTextWidth(textToRender);
      const spaceWidth = isLastWord ? 0 : ctx.doc.getTextWidth(" ");

      // Check if we need to wrap to next line
      if (xPosition + wordWidth > ctx.margin + maxWidth && xPosition > ctx.margin) {
        ctx.yPosition += TYPOGRAPHY.summaryLineHeight.lineHeight;
        xPosition = ctx.margin;
      }

      // Render word
      ctx.doc.text(textToRender, xPosition, ctx.yPosition);
      xPosition += wordWidth;

      // Render space if not last word
      if (!isLastWord) {
        ctx.doc.text(spaceToRender, xPosition, ctx.yPosition);
        xPosition += spaceWidth;
      }
    });
  });

  ctx.yPosition += TYPOGRAPHY.summaryLineHeight.lineHeight + LAYOUT.summaryEndSpacing;
};

// Render key achievements section
const renderKeyAchievements = (ctx: PDFContext, keyAchievements: string[]): void => {
  addSectionTitle(ctx, "KEY ACHIEVEMENTS");
  ctx.doc.setFontSize(TYPOGRAPHY.bodyNormal.size);
  ctx.doc.setTextColor(COLORS.black.r, COLORS.black.g, COLORS.black.b);

  keyAchievements.forEach((achievement) => {
    checkPageBreak(ctx, LAYOUT.projectHeightBase);
    const bulletText = `${CHARS.bullet} ${achievement}`;
    const segments = parseTextForFormatting(bulletText);
    const maxWidth = ctx.pageWidth - 2 * ctx.margin - LAYOUT.bulletIndent;
    let xPosition = ctx.margin + LAYOUT.bulletIndent;

    segments.forEach((segment) => {
      const words = segment.text.split(" ");
      const fontStyle = segment.bold ? "bold" : "normal";
      ctx.doc.setFont("helvetica", fontStyle);

      words.forEach((word, wordIndex) => {
        const isLastWord = wordIndex === words.length - 1;
        const textToRender = word;
        const spaceToRender = isLastWord ? "" : " ";
        const wordWidth = ctx.doc.getTextWidth(textToRender);
        const spaceWidth = isLastWord ? 0 : ctx.doc.getTextWidth(" ");

        if (
          xPosition + wordWidth > ctx.margin + LAYOUT.bulletIndent + maxWidth &&
          xPosition > ctx.margin + LAYOUT.bulletIndent
        ) {
          ctx.yPosition += TYPOGRAPHY.bodyLarge.lineHeight;
          xPosition = ctx.margin + LAYOUT.bulletIndent;
        }

        ctx.doc.text(textToRender, xPosition, ctx.yPosition);
        xPosition += wordWidth;

        if (!isLastWord) {
          ctx.doc.text(spaceToRender, xPosition, ctx.yPosition);
          xPosition += spaceWidth;
        }
      });
    });

    ctx.yPosition += TYPOGRAPHY.bodyLarge.lineHeight + LAYOUT.achievementSpacing;
  });

  ctx.yPosition += LAYOUT.achievementEndSpacing;
};

// Render technical skills section
const renderSkills = (ctx: PDFContext, skills: Record<string, string[]>): void => {
  addSectionTitle(ctx, "TECHNICAL SKILLS");

  ctx.doc.setFontSize(TYPOGRAPHY.bodyNormal.size);
  ctx.doc.setFont("helvetica", "normal");
  ctx.doc.setTextColor(COLORS.black.r, COLORS.black.g, COLORS.black.b);

  Object.entries(skills).forEach(([category, skillList], index) => {
    checkPageBreak(ctx, LAYOUT.projectHeightBase);

    // Category name in bold with dark gray color
    ctx.doc.setFontSize(TYPOGRAPHY.subsectionTitle.size);
    ctx.doc.setFont("helvetica", "bold");
    ctx.doc.setTextColor(COLORS.gray800.r, COLORS.gray800.g, COLORS.gray800.b);
    ctx.doc.text(`${category}:`, ctx.margin, ctx.yPosition);

    // Get the width with current font settings
    const categoryWidth = ctx.doc.getTextWidth(`${category}:`);

    // Skills list - render with keyword highlighting
    ctx.doc.setFontSize(TYPOGRAPHY.bodyNormal.size);
    ctx.doc.setFont("helvetica", "normal");
    ctx.doc.setTextColor(COLORS.black.r, COLORS.black.g, COLORS.black.b);
    const skillsText = skillList.join(", ");
    const skillsLines = ctx.doc.splitTextToSize(
      skillsText,
      ctx.pageWidth - 2 * ctx.margin - categoryWidth - LAYOUT.categorySpacing,
    );
    ctx.doc.text(skillsLines, ctx.margin + categoryWidth + LAYOUT.categorySpacing, ctx.yPosition);
    ctx.yPosition += Math.max(LAYOUT.skillMinLineHeight, skillsLines.length * TYPOGRAPHY.bodyLarge.lineHeight);

    // Add spacing between categories
    if (index < Object.entries(skills).length - 1) {
      ctx.yPosition += LAYOUT.skillCategorySpacing;
    }
  });

  ctx.yPosition += LAYOUT.achievementEndSpacing;
};

// Render professional experience section
const renderExperience = (ctx: PDFContext, experience: ResumeData["experience"]): void => {
  experience.forEach((exp, index) => {
    // Calculate block height
    let blockHeight = LAYOUT.experienceHeightBase;
    exp.responsibilities.forEach((resp) => {
      const respLines = ctx.doc.splitTextToSize(
        `${CHARS.bullet} ${resp}`,
        ctx.pageWidth - 2 * ctx.margin - LAYOUT.bulletIndent,
      );
      blockHeight += respLines.length * TYPOGRAPHY.bodySmall.lineHeight;
    });

    if (index < experience.length - 1) {
      blockHeight += LAYOUT.experienceBlockSpacing;
    }

    // Add section title before first experience
    if (index === 0) {
      if (checkPageBreak(ctx, blockHeight + LAYOUT.sectionTitleExtraSpace)) {
        addSectionTitle(ctx, "PROFESSIONAL EXPERIENCE");
      } else {
        addSectionTitle(ctx, "PROFESSIONAL EXPERIENCE");
      }
    } else {
      checkPageBreak(ctx, blockHeight);
    }

    // Job title
    ctx.doc.setFontSize(TYPOGRAPHY.subsectionTitle.size);
    ctx.doc.setFont("helvetica", "bold");
    ctx.doc.setTextColor(COLORS.black.r, COLORS.black.g, COLORS.black.b);
    ctx.doc.text(exp.title, ctx.margin, ctx.yPosition);
    ctx.yPosition += TYPOGRAPHY.subsectionTitle.lineHeight;

    // Company name and period
    ctx.doc.setFontSize(TYPOGRAPHY.bodyNormal.size);
    ctx.doc.setFont("helvetica", "bold");
    ctx.doc.setTextColor(COLORS.gray800.r, COLORS.gray800.g, COLORS.gray800.b);
    ctx.doc.text(exp.company, ctx.margin, ctx.yPosition);

    const companyWidth = ctx.doc.getTextWidth(exp.company);
    ctx.doc.setFont("helvetica", "normal");
    ctx.doc.setTextColor(COLORS.gray600.r, COLORS.gray600.g, COLORS.gray600.b);
    ctx.doc.setFontSize(TYPOGRAPHY.bodySmall.size);
    ctx.doc.text(` ${CHARS.pipe} ${exp.period}`, ctx.margin + companyWidth, ctx.yPosition);
    ctx.yPosition += LAYOUT.experienceCompanySpacing;

    // Location
    ctx.doc.setTextColor(COLORS.gray600.r, COLORS.gray600.g, COLORS.gray600.b);
    ctx.doc.text(exp.location, ctx.margin, ctx.yPosition);
    ctx.yPosition += LAYOUT.experienceLocationSpacing;

    // Responsibilities
    ctx.doc.setFontSize(TYPOGRAPHY.bodySmall.size);
    ctx.doc.setTextColor(COLORS.gray800.r, COLORS.gray800.g, COLORS.gray800.b);

    exp.responsibilities.forEach((resp) => {
      const bulletText = `${CHARS.bullet} ${resp}`;
      const segments = parseTextForFormatting(bulletText);
      const maxWidth = ctx.pageWidth - 2 * ctx.margin - LAYOUT.bulletIndent;
      let xPosition = ctx.margin + LAYOUT.bulletIndent;

      segments.forEach((segment) => {
        const words = segment.text.split(" ");
        const fontStyle = segment.bold ? "bold" : "normal";
        ctx.doc.setFont("helvetica", fontStyle);

        words.forEach((word, wordIndex) => {
          const isLastWord = wordIndex === words.length - 1;
          const textToRender = word;
          const spaceToRender = isLastWord ? "" : " ";
          const wordWidth = ctx.doc.getTextWidth(textToRender);
          const spaceWidth = isLastWord ? 0 : ctx.doc.getTextWidth(" ");

          if (
            xPosition + wordWidth > ctx.margin + LAYOUT.bulletIndent + maxWidth &&
            xPosition > ctx.margin + LAYOUT.bulletIndent
          ) {
            ctx.yPosition += TYPOGRAPHY.bodySmall.lineHeight;
            xPosition = ctx.margin + LAYOUT.bulletIndent;
          }

          ctx.doc.text(textToRender, xPosition, ctx.yPosition);
          xPosition += wordWidth;

          if (!isLastWord) {
            ctx.doc.text(spaceToRender, xPosition, ctx.yPosition);
            xPosition += spaceWidth;
          }
        });
      });

      ctx.yPosition += TYPOGRAPHY.bodySmall.lineHeight;
    });

    if (index < experience.length - 1) {
      ctx.yPosition += LAYOUT.experienceBlockSpacing;
    }
  });

  ctx.yPosition += LAYOUT.experienceEndSpacing;
};

// Render projects section
const renderProjects = (ctx: PDFContext, projects: ResumeData["projects"]): void => {
  projects.forEach((project, index) => {
    // Calculate block height
    let blockHeight = LAYOUT.projectHeightBase;
    project.details.forEach((detail) => {
      const detailLines = ctx.doc.splitTextToSize(
        `${CHARS.bullet} ${detail}`,
        ctx.pageWidth - 2 * ctx.margin - LAYOUT.bulletIndent,
      );
      blockHeight += detailLines.length * TYPOGRAPHY.bodySmall.lineHeight;
    });

    if (index < projects.length - 1) {
      blockHeight += LAYOUT.projectBlockSpacing;
    }

    // Add section title before first project
    if (index === 0) {
      if (checkPageBreak(ctx, blockHeight + LAYOUT.sectionTitleExtraSpace)) {
        addSectionTitle(ctx, "NOTABLE PROJECTS");
      } else {
        addSectionTitle(ctx, "NOTABLE PROJECTS");
      }
    } else {
      checkPageBreak(ctx, blockHeight);
    }

    // Project name and URL
    ctx.doc.setFontSize(TYPOGRAPHY.subsectionTitle.size);
    ctx.doc.setFont("helvetica", "bold");
    ctx.doc.setTextColor(COLORS.black.r, COLORS.black.g, COLORS.black.b);
    ctx.doc.text(project.name, ctx.margin, ctx.yPosition);

    if (project.links || project.url) {
      const nameWidth = ctx.doc.getTextWidth(project.name);
      ctx.doc.setFontSize(TYPOGRAPHY.bodySmall.size);
      ctx.doc.setFont("helvetica", "normal");
      ctx.doc.setTextColor(COLORS.gray600.r, COLORS.gray600.g, COLORS.gray600.b);
      let xPosition = ctx.margin + nameWidth + LAYOUT.projectNameUrlSpacing;

      if (project.links) {
        // Clickable labels rather than raw URLs: two store listings would overrun the line.
        const parts: Array<{ text: string; url?: string }> = [{ text: "(" }];
        project.links.forEach((link, linkIndex) => {
          if (linkIndex > 0) parts.push({ text: ` ${CHARS.pipe} ` });
          parts.push({ text: link.label, url: link.url });
        });
        parts.push({ text: ")" });

        parts.forEach((part) => {
          if (part.url) ctx.doc.textWithLink(part.text, xPosition, ctx.yPosition, { url: part.url });
          else ctx.doc.text(part.text, xPosition, ctx.yPosition);
          xPosition += ctx.doc.getTextWidth(part.text);
        });
      } else {
        ctx.doc.text(`(${project.url})`, xPosition, ctx.yPosition);
      }
    }
    ctx.yPosition += LAYOUT.projectNameSpacing;

    // Description with keyword highlighting
    ctx.doc.setFontSize(TYPOGRAPHY.bodyNormal.size);
    ctx.doc.setTextColor(COLORS.gray700.r, COLORS.gray700.g, COLORS.gray700.b);
    if (project.description) {
      const segments = parseTextForFormatting(project.description);
      const maxWidth = ctx.pageWidth - 2 * ctx.margin;
      let xPosition = ctx.margin;

      segments.forEach((segment) => {
        const words = segment.text.split(" ");
        const fontStyle = segment.bold ? "bold" : "italic";
        ctx.doc.setFont("helvetica", fontStyle);

        words.forEach((word, wordIndex) => {
          const isLastWord = wordIndex === words.length - 1;
          const textToRender = word;
          const spaceToRender = isLastWord ? "" : " ";
          const wordWidth = ctx.doc.getTextWidth(textToRender);
          const spaceWidth = isLastWord ? 0 : ctx.doc.getTextWidth(" ");

          if (xPosition + wordWidth > ctx.margin + maxWidth && xPosition > ctx.margin) {
            ctx.yPosition += TYPOGRAPHY.bodyNormal.lineHeight;
            xPosition = ctx.margin;
          }

          ctx.doc.text(textToRender, xPosition, ctx.yPosition);
          xPosition += wordWidth;

          if (!isLastWord) {
            ctx.doc.text(spaceToRender, xPosition, ctx.yPosition);
            xPosition += spaceWidth;
          }
        });
      });
      ctx.yPosition += LAYOUT.projectDescriptionSpacing;
    }

    // Details with keyword highlighting
    ctx.doc.setFontSize(TYPOGRAPHY.bodySmall.size);
    ctx.doc.setTextColor(COLORS.gray800.r, COLORS.gray800.g, COLORS.gray800.b);

    project.details.forEach((detail) => {
      const bulletText = `${CHARS.bullet} ${detail}`;
      const segments = parseTextForFormatting(bulletText);
      const maxWidth = ctx.pageWidth - 2 * ctx.margin - LAYOUT.bulletIndent;
      let xPosition = ctx.margin + LAYOUT.bulletIndent;

      segments.forEach((segment) => {
        const words = segment.text.split(" ");
        const fontStyle = segment.bold ? "bold" : "normal";
        ctx.doc.setFont("helvetica", fontStyle);

        words.forEach((word, wordIndex) => {
          const isLastWord = wordIndex === words.length - 1;
          const textToRender = word;
          const spaceToRender = isLastWord ? "" : " ";
          const wordWidth = ctx.doc.getTextWidth(textToRender);
          const spaceWidth = isLastWord ? 0 : ctx.doc.getTextWidth(" ");

          if (
            xPosition + wordWidth > ctx.margin + LAYOUT.bulletIndent + maxWidth &&
            xPosition > ctx.margin + LAYOUT.bulletIndent
          ) {
            ctx.yPosition += TYPOGRAPHY.bodySmall.lineHeight;
            xPosition = ctx.margin + LAYOUT.bulletIndent;
          }

          ctx.doc.text(textToRender, xPosition, ctx.yPosition);
          xPosition += wordWidth;

          if (!isLastWord) {
            ctx.doc.text(spaceToRender, xPosition, ctx.yPosition);
            xPosition += spaceWidth;
          }
        });
      });

      ctx.yPosition += TYPOGRAPHY.bodySmall.lineHeight;
    });

    if (index < projects.length - 1) {
      ctx.yPosition += LAYOUT.projectBlockSpacing;
    }
  });

  ctx.yPosition += LAYOUT.projectEndSpacing;
};

// Render education section
const renderEducation = (ctx: PDFContext, education: ResumeData["education"]): void => {
  addSectionTitle(ctx, "EDUCATION");

  ctx.doc.setFontSize(TYPOGRAPHY.subsectionTitle.size);
  ctx.doc.setFont("helvetica", "bold");
  ctx.doc.setTextColor(COLORS.black.r, COLORS.black.g, COLORS.black.b);
  ctx.doc.text(education.degree, ctx.margin, ctx.yPosition);
  ctx.yPosition += LAYOUT.educationDegreeSpacing;

  ctx.doc.setFontSize(TYPOGRAPHY.bodyNormal.size);
  ctx.doc.setFont("helvetica", "bold");
  ctx.doc.setTextColor(COLORS.gray800.r, COLORS.gray800.g, COLORS.gray800.b);
  ctx.doc.text(education.school, ctx.margin, ctx.yPosition);
  ctx.yPosition += LAYOUT.educationSchoolSpacing;

  ctx.doc.setFontSize(TYPOGRAPHY.bodySmall.size);
  ctx.doc.setFont("helvetica", "normal");
  ctx.doc.setTextColor(COLORS.gray600.r, COLORS.gray600.g, COLORS.gray600.b);
  ctx.doc.text(`${education.location} ${CHARS.pipe} ${education.period}`, ctx.margin, ctx.yPosition);
  ctx.yPosition += LAYOUT.educationLocationSpacing;

  ctx.doc.setTextColor(COLORS.black.r, COLORS.black.g, COLORS.black.b);
  ctx.doc.text(`GPA: ${education.gpa}`, ctx.margin, ctx.yPosition);
  ctx.yPosition += LAYOUT.educationGpaSpacing;
};

// Render languages section
const renderLanguages = (ctx: PDFContext, languages: Record<string, string>): void => {
  addSectionTitle(ctx, "LANGUAGES");

  ctx.doc.setFontSize(TYPOGRAPHY.bodyNormal.size);
  ctx.doc.setFont("helvetica", "normal");
  ctx.doc.setTextColor(COLORS.black.r, COLORS.black.g, COLORS.black.b);

  Object.entries(languages).forEach(([lang, level], index) => {
    // Language name in bold
    ctx.doc.setFont("helvetica", "bold");
    ctx.doc.setTextColor(COLORS.gray800.r, COLORS.gray800.g, COLORS.gray800.b);
    ctx.doc.text(`${lang}:`, ctx.margin, ctx.yPosition);

    const langWidth = ctx.doc.getTextWidth(`${lang}:`);

    // Proficiency level
    ctx.doc.setFont("helvetica", "normal");
    ctx.doc.setTextColor(COLORS.black.r, COLORS.black.g, COLORS.black.b);
    ctx.doc.text(level, ctx.margin + langWidth + LAYOUT.categorySpacing, ctx.yPosition);

    if (index < Object.entries(languages).length - 1) {
      ctx.yPosition += LAYOUT.skillMinLineHeight;
    }
  });
};

const generateTitle = (resumeData: ResumeData): string => {
  const now = new Date();
  const day = now.getDate().toString().padStart(2, "0");
  const month = now.toLocaleDateString("en-US", { month: "short" }).toLowerCase();
  const year = now.getFullYear();

  return `Resume ${resumeData.personalInfo.name} - Generated on ${day} ${month}, ${year}`;
};

// Render footer

export const buildResumePDF = (resumeData: ResumeData): jsPDF => {
  const doc = new jsPDF();
  const ctx: PDFContext = {
    doc,
    pageWidth: doc.internal.pageSize.getWidth(),
    pageHeight: doc.internal.pageSize.getHeight(),
    margin: LAYOUT.pageMargin,
    yPosition: LAYOUT.initialYPosition,
  };

  // Render all sections
  renderHeader(ctx, resumeData.personalInfo);
  renderSummary(ctx, resumeData.summary);
  renderKeyAchievements(ctx, resumeData.keyAchievements);
  renderSkills(ctx, resumeData.skills);
  renderExperience(ctx, resumeData.experience);
  renderProjects(ctx, resumeData.projects);
  renderEducation(ctx, resumeData.education);
  renderLanguages(ctx, resumeData.languages);

  const title = generateTitle(resumeData);

  doc.setProperties({
    title,
    author: resumeData.personalInfo.name,
    subject: title,
    keywords: "resume, pdf",
  });

  return doc;
};
