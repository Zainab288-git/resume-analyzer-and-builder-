import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} from 'docx';
import { Education, ResumeData } from '../types/resume';

function getEducationsList(data: ResumeData): Education[] {
  if (Array.isArray(data.educations) && data.educations.length > 0) {
    return data.educations.filter(
      e => e.collegeName?.trim() || e.degree?.trim() || e.branch?.trim()
    );
  }
  if (
    data.education &&
    (data.education.collegeName?.trim() || data.education.degree?.trim() || data.education.branch?.trim())
  ) {
    return [data.education];
  }
  return [];
}

function sectionHeading(title: string, accentHex: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 220, after: 80 },
    border: {
      bottom: {
        color: accentHex,
        space: 3,
        style: BorderStyle.SINGLE,
        size: 6,
      },
    },
    children: [
      new TextRun({
        text: title.toUpperCase(),
        bold: true,
        size: 21,
        color: accentHex,
        font: 'Calibri',
      }),
    ],
  });
}

function bulletParagraph(text: string): Paragraph {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 60 },
    children: [
      new TextRun({
        text,
        size: 20,
        color: '1E293B',
        font: 'Calibri',
      }),
    ],
  });
}

export async function downloadResumeDocx(
  data: ResumeData,
  template: 'classic' | 'indigo' | 'minimal' = 'classic'
): Promise<void> {
  const accentHex =
    template === 'indigo' ? '4338CA' : template === 'minimal' ? '0F172A' : '1E293B';

  const p = data.personalInfo;
  const children: Paragraph[] = [];

  // Name Header (Single Column, ATS Standard)
  children.push(
    new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: p.fullName?.trim() || 'Candidate Name',
          bold: true,
          size: 36,
          color: '0F172A',
          font: 'Calibri',
        }),
      ],
    })
  );

  if (data.targetRole?.trim()) {
    children.push(
      new Paragraph({
        spacing: { after: 60 },
        children: [
          new TextRun({
            text: data.targetRole.trim(),
            bold: true,
            size: 22,
            color: accentHex,
            font: 'Calibri',
          }),
        ],
      })
    );
  }

  // Contact line
  const locationStr = [p.city?.trim(), p.state?.trim()].filter(Boolean).join(', ');
  const contactItems = [
    p.email?.trim(),
    p.phone?.trim(),
    locationStr,
    p.linkedInUrl?.trim(),
    p.gitHubUrl?.trim(),
    p.portfolioUrl?.trim(),
  ].filter(Boolean);

  if (contactItems.length > 0) {
    children.push(
      new Paragraph({
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: contactItems.join('  |  '),
            size: 19,
            color: '475569',
            font: 'Calibri',
          }),
        ],
      })
    );
  }

  // Professional Summary & Career Objective
  if (p.summary?.trim() || p.careerObjective?.trim()) {
    children.push(sectionHeading('Professional Summary', accentHex));
    if (p.summary?.trim()) {
      children.push(
        new Paragraph({
          spacing: { after: 80 },
          children: [
            new TextRun({
              text: p.summary.trim(),
              size: 20,
              color: '1E293B',
              font: 'Calibri',
            }),
          ],
        })
      );
    }
    if (p.careerObjective?.trim()) {
      children.push(
        new Paragraph({
          spacing: { after: 80 },
          children: [
            new TextRun({
              text: 'Career Objective: ',
              bold: true,
              size: 20,
              color: '0F172A',
              font: 'Calibri',
            }),
            new TextRun({
              text: p.careerObjective.trim(),
              size: 20,
              color: '1E293B',
              font: 'Calibri',
            }),
          ],
        })
      );
    }
  }

  // Education (Multiple entries supported)
  const educations = getEducationsList(data);
  if (educations.length > 0) {
    children.push(sectionHeading('Education', accentHex));
    for (const edu of educations) {
      const timeline =
        edu.startYear?.trim() || edu.endYear?.trim()
          ? `${edu.startYear?.trim() || ''}${edu.startYear && edu.endYear ? ' – ' : ''}${edu.endYear?.trim() || ''}`
          : edu.semesterOrGradYear?.trim() || edu.graduationYear?.trim() || '';

      children.push(
        new Paragraph({
          spacing: { before: 40, after: 20 },
          children: [
            new TextRun({
              text: edu.collegeName?.trim() || 'Institution',
              bold: true,
              size: 21,
              color: '0F172A',
              font: 'Calibri',
            }),
            ...(timeline
              ? [
                  new TextRun({
                    text: `   (${timeline})`,
                    size: 19,
                    color: '475569',
                    font: 'Calibri',
                  }),
                ]
              : []),
          ],
        })
      );

      const degreeLine = [edu.degree?.trim(), edu.branch?.trim()].filter(Boolean).join(' — ');
      if (degreeLine || edu.score?.trim()) {
        children.push(
          new Paragraph({
            spacing: { after: 80 },
            children: [
              new TextRun({
                text: [degreeLine, edu.score?.trim() ? `Score: ${edu.score.trim()}` : '']
                  .filter(Boolean)
                  .join('  |  '),
                size: 20,
                color: '334155',
                font: 'Calibri',
              }),
            ],
          })
        );
      }
    }
  }

  // Technical Skills
  const s = data.skills;
  const skillRows: Array<{ label: string; items: string[] }> = [
    { label: 'Programming Languages', items: s.programmingLanguages || [] },
    { label: 'Frameworks & Libraries', items: [...(s.frameworks || []), ...(s.technicalSkills || [])] },
    { label: 'Databases', items: s.databases || [] },
    { label: 'Cloud Platforms', items: s.cloudPlatforms || [] },
    { label: 'Tools & Technologies', items: s.toolsAndTechnologies || [] },
    { label: 'Other Relevant Skills', items: [...(s.otherSkills || []), ...(s.softSkills || [])] },
  ].filter(r => r.items.length > 0);

  if (skillRows.length > 0) {
    children.push(sectionHeading('Technical Skills', accentHex));
    for (const row of skillRows) {
      const uniqueItems = Array.from(new Set(row.items.map(x => x.trim()).filter(Boolean)));
      children.push(
        new Paragraph({
          spacing: { after: 50 },
          children: [
            new TextRun({
              text: `${row.label}: `,
              bold: true,
              size: 20,
              color: '0F172A',
              font: 'Calibri',
            }),
            new TextRun({
              text: uniqueItems.join(', '),
              size: 20,
              color: '1E293B',
              font: 'Calibri',
            }),
          ],
        })
      );
    }
  }

  // Internships & Experience
  if (Array.isArray(data.experiences) && data.experiences.length > 0) {
    const validExps = data.experiences.filter(e => e.companyName?.trim() || e.jobRole?.trim());
    if (validExps.length > 0) {
      children.push(sectionHeading('Experience & Internships', accentHex));
      for (const exp of validExps) {
        children.push(
          new Paragraph({
            spacing: { before: 60, after: 40 },
            children: [
              new TextRun({
                text: `${exp.jobRole?.trim() || 'Role'} — ${exp.companyName?.trim() || 'Company'}`,
                bold: true,
                size: 21,
                color: '0F172A',
                font: 'Calibri',
              }),
              ...(exp.duration?.trim()
                ? [
                    new TextRun({
                      text: `  (${exp.duration.trim()})`,
                      size: 19,
                      color: '475569',
                      font: 'Calibri',
                    }),
                  ]
                : []),
            ],
          })
        );
        if (exp.description?.trim()) {
          children.push(bulletParagraph(exp.description.trim()));
        }
        if (exp.achievements?.trim()) {
          children.push(bulletParagraph(`Key Achievement: ${exp.achievements.trim()}`));
        }
      }
    }
  }

  // Projects
  if (Array.isArray(data.projects) && data.projects.length > 0) {
    const validProjects = data.projects.filter(pr => pr.title?.trim() || pr.description?.trim());
    if (validProjects.length > 0) {
      children.push(sectionHeading('Projects', accentHex));
      for (const proj of validProjects) {
        children.push(
          new Paragraph({
            spacing: { before: 60, after: 30 },
            children: [
              new TextRun({
                text: proj.title?.trim() || 'Project',
                bold: true,
                size: 21,
                color: '0F172A',
                font: 'Calibri',
              }),
              ...(proj.role?.trim()
                ? [
                    new TextRun({
                      text: `  |  Role: ${proj.role.trim()}`,
                      size: 19,
                      color: '475569',
                      font: 'Calibri',
                    }),
                  ]
                : []),
              ...(proj.projectLink?.trim()
                ? [
                    new TextRun({
                      text: `  [${proj.projectLink.trim()}]`,
                      size: 18,
                      color: accentHex,
                      font: 'Calibri',
                    }),
                  ]
                : []),
            ],
          })
        );

        if (proj.technologies?.length) {
          children.push(
            new Paragraph({
              spacing: { after: 40 },
              children: [
                new TextRun({
                  text: 'Technologies: ',
                  bold: true,
                  size: 19,
                  color: '334155',
                  font: 'Calibri',
                }),
                new TextRun({
                  text: proj.technologies.join(', '),
                  size: 19,
                  color: '334155',
                  font: 'Calibri',
                }),
              ],
            })
          );
        }
        if (proj.description?.trim()) {
          children.push(bulletParagraph(proj.description.trim()));
        }
        if (proj.achievements?.trim()) {
          children.push(bulletParagraph(`Key Achievement: ${proj.achievements.trim()}`));
        }
      }
    }
  }

  // Certifications
  if (Array.isArray(data.certifications) && data.certifications.length > 0) {
    const validCerts = data.certifications.filter(c => c.name?.trim());
    if (validCerts.length > 0) {
      children.push(sectionHeading('Certifications', accentHex));
      for (const cert of validCerts) {
        const dateVal = cert.completionDate?.trim() || cert.year?.trim();
        const line = [
          cert.name.trim(),
          cert.issuingOrganization?.trim(),
          dateVal ? `(${dateVal})` : '',
          cert.credentialLink?.trim() ? `[${cert.credentialLink.trim()}]` : '',
        ]
          .filter(Boolean)
          .join(' — ');
        children.push(bulletParagraph(line));
      }
    }
  }

  // Achievements & Activities
  const act = data.achievementsAndActivities;
  if (act) {
    const groups: Array<{ label: string; items: string[] }> = [
      { label: 'Technical Workshops', items: act.workshops || [] },
      { label: 'Hackathons', items: act.hackathons || [] },
      { label: 'Competitions', items: act.competitions || [] },
      { label: 'Leadership Activities', items: act.leadership || [] },
      { label: 'Volunteering', items: act.volunteering || [] },
      { label: 'Other Achievements', items: act.other || [] },
    ].filter(g => g.items.length > 0);

    if (groups.length > 0) {
      children.push(sectionHeading('Achievements & Activities', accentHex));
      for (const grp of groups) {
        children.push(bulletParagraph(`${grp.label}: ${grp.items.join('; ')}`));
      }
    }
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 720,
              bottom: 720,
              left: 864,
              right: 864,
            },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const safeName = (p.fullName?.trim() || 'ResumePro-Resume')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-|-$/g, '');

  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeName}-ATS-Resume.docx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
