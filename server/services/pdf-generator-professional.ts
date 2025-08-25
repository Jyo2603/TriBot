// Professional PDF Resume Generator - Enhanced Version
export async function generateProfessionalResumePDF(resumeData: any): Promise<Buffer> {
  try {
    const PDFDocument = await import('pdfkit');
    const { personalInfo, summary, experience, education, projects, certifications, technicalSkills, softSkills } = resumeData;
    
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument.default({ 
          margin: 50,
          size: 'A4'
        });
        
        const chunks: Buffer[] = [];
        doc.on('data', chunk => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);

        const pageWidth = doc.page.width;
        const leftMargin = 50;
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
          
          if (currentLine) lines.push(currentLine);
          return lines;
        };

        // Helper function for section headers with underline
        const addSectionHeader = (title: string) => {
          checkNewPage(40);
          doc.fontSize(14).font('Helvetica-Bold').fillColor('#000000');
          doc.text(title, leftMargin, yPosition);
          
          // Add underline
          const titleWidth = doc.widthOfString(title);
          doc.strokeColor('#000000').lineWidth(1);
          doc.moveTo(leftMargin, yPosition + 18)
             .lineTo(leftMargin + titleWidth, yPosition + 18)
             .stroke();
          yPosition += 30;
        };

        // PROFESSIONAL HEADER - Enhanced Layout
        doc.fontSize(24).font('Helvetica-Bold').fillColor('#1a365d');
        const nameWidth = doc.widthOfString(personalInfo.fullName || 'N/A');
        const centerX = (pageWidth - nameWidth) / 2;
        doc.text(personalInfo.fullName || 'N/A', centerX, yPosition);
        yPosition += 30;
        
        // Add decorative line under name
        doc.strokeColor('#1a365d').lineWidth(2);
        doc.moveTo(centerX, yPosition - 5)
           .lineTo(centerX + nameWidth, yPosition - 5)
           .stroke();
        yPosition += 15;
        
        // Contact Information - Better formatted with icons
        doc.fontSize(10).font('Helvetica').fillColor('#4a5568');
        const contactParts = [];
        if (personalInfo.phone) contactParts.push(`📞 ${personalInfo.phone}`);
        if (personalInfo.email) contactParts.push(`📧 ${personalInfo.email}`);
        
        // First line: Phone and Email
        if (contactParts.length > 0) {
          const firstLine = contactParts.join('   •   ');
          const firstLineWidth = doc.widthOfString(firstLine);
          doc.text(firstLine, (pageWidth - firstLineWidth) / 2, yPosition);
          yPosition += 14;
        }
        
        // Second line: LinkedIn and GitHub
        const linkParts = [];
        if (personalInfo.linkedin) linkParts.push(`🔗 LinkedIn: ${personalInfo.linkedin}`);
        if (personalInfo.github) linkParts.push(`💻 GitHub: ${personalInfo.github}`);
        
        if (linkParts.length > 0) {
          const secondLine = linkParts.join('   •   ');
          const secondLineWidth = doc.widthOfString(secondLine);
          doc.text(secondLine, (pageWidth - secondLineWidth) / 2, yPosition);
          yPosition += 25;
        }
        
        // Add separator line
        doc.strokeColor('#e2e8f0').lineWidth(1);
        doc.moveTo(leftMargin, yPosition)
           .lineTo(pageWidth - 50, yPosition)
           .stroke();
        yPosition += 20;

        // EDUCATION SECTION (First)
        if (education && education.length > 0) {
          addSectionHeader('Education');
          
          education.forEach((edu: any) => {
            checkNewPage(50);
            
            // Institution and dates on same line
            doc.fontSize(11).font('Helvetica-Bold').fillColor('#000000');
            const institution = edu.institution || 'Institution';
            doc.text(institution, leftMargin, yPosition);
            
            // Date on the right
            if (edu.startDate || edu.endDate) {
              const dateText = edu.current ? `${edu.startDate} – Present` : `${edu.startDate} – ${edu.endDate}`;
              const dateWidth = doc.widthOfString(dateText);
              doc.text(dateText, pageWidth - 50 - dateWidth, yPosition);
            }
            yPosition += 14;
            
            // Degree and field
            doc.fontSize(11).font('Helvetica').fillColor('#000000');
            const degreeText = edu.field ? `${edu.degree} – ${edu.field}` : edu.degree;
            doc.text(degreeText, leftMargin, yPosition);
            yPosition += 12;
            
            // GPA/Score
            if (edu.gpa) {
              doc.fontSize(11).font('Helvetica').fillColor('#000000');
              const gpaLabel = edu.gpa.includes('%') ? 'Score:' : 'CGPA:';
              doc.text(`${gpaLabel} ${edu.gpa}`, leftMargin, yPosition);
              yPosition += 12;
            }
            
            yPosition += 8;
          });
          yPosition += 10;
        }

        // TECHNICAL SKILLS SECTION
        if (technicalSkills && technicalSkills.length > 0) {
          addSectionHeader('Technical Skills');
          
          // Organize technical skills by category
          const skillCategories = {
            'Languages': [] as string[],
            'Frameworks': [] as string[],
            'Operating Systems': [] as string[],
            'Tools': [] as string[],
            'Databases': [] as string[]
          };
          
          // Categorize ONLY technical skills intelligently - FIXED PRIORITIZATION
          technicalSkills.forEach((skill: string) => {
            const skillLower = skill.toLowerCase();
            
            // Check more specific matches FIRST to prevent OpenCV/VS Code going to Languages
            if (['opencv', 'opencl'].some(cv => skillLower.includes(cv))) {
              skillCategories['Frameworks'].push(skill); // OpenCV goes to Frameworks
            } else if (['vs code', 'vscode', 'visual studio code'].some(tool => skillLower.includes(tool))) {
              skillCategories['Tools'].push(skill); // VS Code goes to Tools  
            } else if (['react', 'angular', 'vue', 'node', 'express', 'flask', 'django', 'bootstrap'].some(fw => skillLower.includes(fw))) {
              skillCategories['Frameworks'].push(skill);
            } else if (['git', 'github', 'postman', 'wireshark', 'docker', 'aws'].some(tool => skillLower.includes(tool))) {
              skillCategories['Tools'].push(skill);
            } else if (['mysql', 'mongodb', 'postgresql', 'sqlite', 'oracle', 'atlas'].some(db => skillLower.includes(db))) {
              skillCategories['Databases'].push(skill);
            } else if (['windows', 'linux', 'mac', 'ubuntu'].some(os => skillLower.includes(os))) {
              skillCategories['Operating Systems'].push(skill);
            } else if (['java', 'python', 'c', 'html', 'css', 'javascript', 'c++', 'typescript', 'reactjs'].some(lang => skillLower.includes(lang))) {
              skillCategories['Languages'].push(skill); // Languages checked LAST
            } else {
              skillCategories['Tools'].push(skill); // Default to Tools
            }
          });
          
          // Display categorized technical skills with proper spacing
          Object.entries(skillCategories).forEach(([category, skills]) => {
            if (skills.length > 0) {
              checkNewPage(30);
              doc.fontSize(11).font('Helvetica-Bold').fillColor('#000000');
              doc.text(`${category}:`, leftMargin, yPosition);
              
              doc.fontSize(11).font('Helvetica').fillColor('#000000');
              const skillText = skills.join(', ');
              const skillLines = wrapText(skillText, pageWidth - leftMargin - 140);
              skillLines.forEach((line, index) => {
                doc.text(line, leftMargin + 120, yPosition + (index * 14));
              });
              yPosition += Math.max(14, skillLines.length * 14) + 8;
            }
          });
          yPosition += 15;
        }

        // SOFT SKILLS SECTION (SEPARATE!)
        if (softSkills && softSkills.length > 0) {
          addSectionHeader('Soft Skills');
          
          checkNewPage(30);
          doc.fontSize(11).font('Helvetica').fillColor('#000000');
          const skillText = softSkills.join(', ');
          const skillLines = wrapText(skillText, pageWidth - leftMargin - 50);
          skillLines.forEach((line, index) => {
            doc.text(line, leftMargin, yPosition + (index * 14));
          });
          yPosition += Math.max(14, skillLines.length * 14) + 20;
        }

        // REMOVED HARDCODED COURSEWORK - Only using your data

        // EXPERIENCE SECTION
        if (experience && experience.length > 0) {
          addSectionHeader('Experience');
          
          experience.forEach((exp: any) => {
            checkNewPage(80);
            
            // Job title and company
            doc.fontSize(11).font('Helvetica-Bold').fillColor('#000000');
            const jobTitle = `${exp.title} – ${exp.company}`;
            doc.text(jobTitle, leftMargin, yPosition);
            
            // Date on the right
            if (exp.startDate || exp.endDate) {
              const dateText = exp.current ? `${exp.startDate} – Present` : `${exp.startDate} – ${exp.endDate}`;
              const dateWidth = doc.widthOfString(dateText);
              doc.text(dateText, pageWidth - 50 - dateWidth, yPosition);
            }
            yPosition += 16;
            
            // Description with bullet points
            if (exp.description) {
              doc.fontSize(11).font('Helvetica').fillColor('#000000');
              const descLines = exp.description.split('\n').filter((line: string) => line.trim());
              descLines.forEach((line: string) => {
                const cleanLine = line.trim().replace(/^[•-]\s*/, ''); // Remove existing bullets
                doc.text(`• ${cleanLine}`, leftMargin + 20, yPosition);
                yPosition += 14;
              });
            }
            
            yPosition += 15;
          });
        }

        // PROJECTS SECTION
        if (projects && projects.length > 0 && projects.some((p: any) => p.name && p.name.trim())) {
          addSectionHeader('Projects');
          
          projects.forEach((project: any) => {
            if (project.name && project.name.trim()) {
              checkNewPage(60);
              
              // Project name
              doc.fontSize(11).font('Helvetica-Bold').fillColor('#000000');
              doc.text(project.name, leftMargin, yPosition);
              yPosition += 14;
              
              // Technologies
              let techString = '';
              if (project.technologies) {
                if (Array.isArray(project.technologies)) {
                  techString = project.technologies.filter(Boolean).join(', ');
                } else if (typeof project.technologies === 'string' && project.technologies.trim()) {
                  techString = project.technologies.trim();
                }
              }
              
              if (techString) {
                doc.fontSize(11).font('Helvetica').fillColor('#000000');
                doc.text(`Tech: ${techString}`, leftMargin, yPosition);
                yPosition += 14;
              }
              
              // Description
              if (project.description) {
                doc.fontSize(11).font('Helvetica').fillColor('#000000');
                doc.text(`• ${project.description}`, leftMargin + 20, yPosition);
                yPosition += 14;
              }
              
              yPosition += 8;
            }
          });
          yPosition += 10;
        }

        // CERTIFICATIONS
        if (certifications && certifications.length > 0) {
          addSectionHeader('Certifications');
          
          certifications.forEach((cert: any) => {
            checkNewPage(20);
            doc.fontSize(11).font('Helvetica').fillColor('#000000');
            const certText = cert.date ? `• ${cert.name} (${cert.date})` : `• ${cert.name}`;
            doc.text(certText, leftMargin + 20, yPosition);
            yPosition += 14;
          });
          
          // Add a note about LinkedIn verification if needed
          if (certifications.some((cert: any) => cert.link)) {
            yPosition += 10;
            doc.fontSize(10).font('Helvetica').fillColor('#666666');
            doc.text('View certificates on LinkedIn', leftMargin, yPosition);
          }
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