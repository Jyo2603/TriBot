// Professional PDF Resume Generator
export async function generateProfessionalResumePDF(resumeData: any): Promise<Buffer> {
  try {
    const PDFDocument = await import('pdfkit');
    const { personalInfo, summary, experience, education, skills, projects, certifications } = resumeData;
    
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument.default({ 
          margin: 40,
          size: 'A4'
        });
        
        const chunks: Buffer[] = [];
        doc.on('data', chunk => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);

        const pageWidth = doc.page.width;
        const leftMargin = 40;
        let yPosition = 60;

        // Helper function for page management
        const checkNewPage = (neededSpace: number) => {
          if (yPosition + neededSpace > doc.page.height - 60) {
            doc.addPage();
            yPosition = 60;
          }
        };

        // Helper function for text wrapping
        const wrapText = (text: string, maxWidth: number) => {
          const words = text.split(' ');
          const lines = [];
          let currentLine = '';

          for (const word of words) {
            const testLine = currentLine ? currentLine + ' ' + word : word;
            const testWidth = doc.widthOfString(testLine);
            
            if (testWidth > maxWidth && currentLine) {
              lines.push(currentLine);
              currentLine = word;
            } else {
              currentLine = testLine;
            }
          }
          
          if (currentLine) {
            lines.push(currentLine);
          }
          
          return lines;
        };

        // Professional Header
        doc.fontSize(24).font('Helvetica-Bold').fillColor('#1a365d');
        doc.text(personalInfo.fullName || 'N/A', leftMargin, yPosition);
        yPosition += 35;
        
        // Contact Information - Professional Layout
        doc.fontSize(10).font('Helvetica').fillColor('#4a5568');
        const contactLine = [personalInfo.email, personalInfo.phone, personalInfo.location].filter(Boolean).join(' • ');
        if (contactLine) {
          doc.text(contactLine, leftMargin, yPosition);
          yPosition += 14;
        }
        
        // Social Links
        const links = [];
        if (personalInfo.linkedin) links.push(`LinkedIn: ${personalInfo.linkedin}`);
        if (personalInfo.github) links.push(`GitHub: ${personalInfo.github}`);
        if (personalInfo.website) links.push(`Website: ${personalInfo.website}`);
        
        if (links.length > 0) {
          doc.fontSize(9).fillColor('#718096').text(links.join(' • '), leftMargin, yPosition);
          yPosition += 18;
        }
        
        // Add horizontal line
        doc.strokeColor('#e2e8f0').lineWidth(1).moveTo(leftMargin, yPosition).lineTo(pageWidth - leftMargin, yPosition).stroke();
        yPosition += 25;

        // Professional Summary
        if (summary && summary.trim()) {
          checkNewPage(80);
          doc.fontSize(13).font('Helvetica-Bold').fillColor('#2d3748');
          doc.text('PROFESSIONAL SUMMARY', leftMargin, yPosition);
          yPosition += 20;
          
          doc.fontSize(10).font('Helvetica').fillColor('#4a5568');
          const summaryLines = wrapText(summary, pageWidth - 2 * leftMargin);
          summaryLines.forEach(line => {
            doc.text(line, leftMargin, yPosition);
            yPosition += 14;
          });
          yPosition += 20;
        }

        // Professional Experience
        if (experience && experience.length > 0) {
          checkNewPage(100);
          doc.fontSize(13).font('Helvetica-Bold').fillColor('#2d3748');
          doc.text('PROFESSIONAL EXPERIENCE', leftMargin, yPosition);
          yPosition += 25;
          
          experience.forEach((exp: any) => {
            checkNewPage(100);
            
            // Job Title
            doc.fontSize(12).font('Helvetica-Bold').fillColor('#3182ce');
            doc.text(exp.title, leftMargin, yPosition);
            yPosition += 16;
            
            // Company, Location, and Dates
            doc.fontSize(10).font('Helvetica-Bold').fillColor('#38a169');
            const companyInfo = `${exp.company}${exp.location ? `, ${exp.location}` : ''}`;
            doc.text(companyInfo, leftMargin, yPosition);
            
            // Dates aligned to the right
            const dateText = `${exp.startDate} - ${exp.current ? 'Present' : exp.endDate}`;
            doc.fontSize(10).font('Helvetica').fillColor('#718096');
            doc.text(dateText, leftMargin + 350, yPosition);
            yPosition += 18;
            
            // Job Description
            if (exp.description) {
              doc.fontSize(9).font('Helvetica').fillColor('#4a5568');
              const descLines = exp.description.split('\n').filter((line: string) => line.trim());
              descLines.forEach((line: string) => {
                const cleanLine = line.replace(/^[•\-\*]\s*/, '').trim();
                const bulletLines = wrapText(`• ${cleanLine}`, pageWidth - 2 * leftMargin - 15);
                bulletLines.forEach((bulletLine, index) => {
                  doc.text(bulletLine, leftMargin + (index === 0 ? 0 : 12), yPosition);
                  yPosition += 12;
                });
              });
            }
            yPosition += 18;
          });
        }

        // Education
        if (education && education.length > 0) {
          console.log('PDF Generation - Education data:', JSON.stringify(education, null, 2));
          checkNewPage(80);
          doc.fontSize(13).font('Helvetica-Bold').fillColor('#2d3748');
          doc.text('EDUCATION', leftMargin, yPosition);
          yPosition += 25;
          
          education.forEach((edu: any) => {
            checkNewPage(60);
            
            // Institution
            doc.fontSize(12).font('Helvetica-Bold').fillColor('#3182ce');
            doc.text(edu.institution, leftMargin, yPosition);
            yPosition += 16;
            
            // Degree line
            const degree = `${edu.degree}${edu.field ? ` in ${edu.field}` : ''}`;
            doc.fontSize(11).font('Helvetica').fillColor('#4a5568');
            doc.text(degree, leftMargin, yPosition);
            yPosition += 14;
            
            // Dates and GPA on separate line
            const rightInfo = [];
            if (edu.startDate || edu.endDate) {
              rightInfo.push(`${edu.startDate} - ${edu.current ? 'Present' : edu.endDate}`);
            }
            if (edu.gpa && edu.gpa.trim()) {
              rightInfo.push(`GPA: ${edu.gpa}`);
            }
            
            if (rightInfo.length > 0) {
              doc.fontSize(10).fillColor('#718096');
              doc.text(rightInfo.join(' • '), leftMargin, yPosition);
              yPosition += 14;
            } else {
              // Still add spacing even if no dates/GPA
              yPosition += 6;
            }
            yPosition += 15;
          });
        }

        // Technical Skills - Better formatting
        if (skills && skills.length > 0) {
          checkNewPage(60);
          doc.fontSize(13).font('Helvetica-Bold').fillColor('#2d3748');
          doc.text('TECHNICAL SKILLS', leftMargin, yPosition);
          yPosition += 20;
          
          // Organize skills into categories or rows
          const skillArray = Array.isArray(skills) ? skills : [skills];
          
          doc.fontSize(10).font('Helvetica').fillColor('#4a5568');
          const skillText = skillArray.join(' • ');
          const skillLines = wrapText(skillText, pageWidth - 2 * leftMargin);
          
          skillLines.forEach(line => {
            doc.text(line, leftMargin, yPosition);
            yPosition += 13;
          });
          yPosition += 20;
        }

        // Projects (only if they exist and are meaningful)
        if (projects && projects.length > 0 && projects.some((p: any) => p.name && p.name.trim())) {
          console.log('PDF Generation - Projects data:', JSON.stringify(projects, null, 2));
          checkNewPage(80);
          doc.fontSize(13).font('Helvetica-Bold').fillColor('#2d3748');
          doc.text('PROJECTS', leftMargin, yPosition);
          yPosition += 25;
          
          projects.forEach((project: any) => {
            if (project.name && project.name.trim()) {
              checkNewPage(80);
              doc.fontSize(11).font('Helvetica-Bold').fillColor('#3182ce');
              doc.text(project.name, leftMargin, yPosition);
              yPosition += 14;
              
              // Project description
              if (project.description) {
                doc.fontSize(9).font('Helvetica').fillColor('#4a5568');
                const projLines = wrapText(project.description, pageWidth - 2 * leftMargin);
                projLines.forEach(line => {
                  doc.text(line, leftMargin, yPosition);
                  yPosition += 12;
                });
                yPosition += 8;
              }
              
              // Technologies used
              console.log(`Project ${project.name} technologies:`, project.technologies);
              
              // Handle both array and string formats for technologies
              let techString = '';
              if (project.technologies) {
                if (Array.isArray(project.technologies)) {
                  techString = project.technologies.filter(Boolean).join(', ');
                } else if (typeof project.technologies === 'string' && project.technologies.trim()) {
                  techString = project.technologies.trim();
                }
              }
              
              if (techString) {
                doc.fontSize(9).font('Helvetica-Bold').fillColor('#059669');
                doc.text('Technologies: ', leftMargin, yPosition);
                doc.fontSize(9).font('Helvetica').fillColor('#4a5568');
                doc.text(techString, leftMargin + 70, yPosition);
                yPosition += 12;
              } else {
                console.log(`No technologies found for project ${project.name}:`, {
                  technologies: project.technologies,
                  allFields: Object.keys(project)
                });
              }
              
              // Project link
              if (project.link && project.link.trim()) {
                doc.fontSize(8).font('Helvetica').fillColor('#3182ce');
                doc.text(`Link: ${project.link}`, leftMargin, yPosition);
                yPosition += 12;
              }
              
              yPosition += 15;
            }
          });
        }

        // Certifications
        if (certifications && certifications.length > 0) {
          checkNewPage(60);
          doc.fontSize(13).font('Helvetica-Bold').fillColor('#2d3748');
          doc.text('CERTIFICATIONS', leftMargin, yPosition);
          yPosition += 25;
          
          certifications.forEach((cert: any) => {
            checkNewPage(20);
            doc.fontSize(10).font('Helvetica').fillColor('#4a5568');
            doc.text(cert.name, leftMargin, yPosition);
            if (cert.date) {
              doc.fontSize(10).fillColor('#718096');
              doc.text(`(${cert.date})`, leftMargin + 300, yPosition);
            }
            yPosition += 15;
          });
        }

        doc.end();
      } catch (err) {
        reject(err);
      }
    });
  } catch (error) {
    console.error('PDF generation error:', error);
    throw new Error(`Failed to generate PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}