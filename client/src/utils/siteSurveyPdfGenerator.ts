import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import asafeHeaderImg from '../assets/asafe-header.png';
import asafeWarehouseImg from '../assets/asafe-warehouse.png';
// Import A-SAFE logo
import asafeLogoImg from '../../../attached_assets/A-SAFE_Logo_Assets/LOGO/PNG/A-SAFE_Logo_Primary_Version.png';

interface SurveyArea {
  id: string;
  zoneName: string;
  areaName: string;
  areaType: string;
  customApplicationArea?: string;
  issueDescription?: string;
  currentCondition: string;
  riskLevel: string;
  vehicleWeight?: number;
  vehicleSpeed?: number;
  impactAngle?: number;
  calculatedJoules?: number;
  photosUrls?: string[];
  recommendedProducts?: Array<{
    productId: string;
    productName: string;
    imageUrl?: string;
    impactRating?: number;
    reason?: string;
    price?: number;
  }>;
}

interface SiteSurvey {
  id: string;
  title: string;
  facilityName: string;
  facilityLocation: string;
  description?: string;
  overallRiskLevel?: string;
  totalAreasReviewed?: number;
  totalImpactCalculations?: number;
  riskBreakdown?: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  conditionBreakdown?: {
    critical: number;
    damaged: number;
    unprotected: number;
    good: number;
  };
  createdAt?: string;
  updatedAt?: string;
  requestedByName?: string;
  requestedByPosition?: string;
  requestedByEmail?: string;
  requestedByMobile?: string;
  companyLogoUrl?: string;
}

// Risk & Benefit data
const applicationAreaData = {
  "WorkStation(s)": {
    risk: "Employees seated close to vehicle routes remain exposed while distracted. Basic, non-tested barriers are easily damaged and ineffective against real impacts.",
    benefit: "Impact-rated barriers shield staff, reduce repeat maintenance, and prevent costly downtime from accidents."
  },
  "Pedestrian Walkways": {
    risk: "Painted lines alone offer no protection. Pedestrians are exposed to vehicles, blocked routes, and poor driver visibility.",
    benefit: "Physical barriers safely segregate pedestrians, maintain evacuation routes, and improve MHE efficiency with fewer obstacles."
  },
  "Crossing Points / Entry & Exits": {
    risk: "Staff crossing high-traffic or blind spots are vulnerable. Painted markings fail to stop vehicles or distracted pedestrians.",
    benefit: "Guided crossings and barriers provide safe, visible, and controlled movement across vehicle zones."
  },
  "Racking": {
    risk: "Vehicle impacts compromise racking integrity, risking collapse, product loss, and costly replacement.",
    benefit: "Barriers preserve racking stability, prevent collapse, and protect both staff and stored goods."
  },
  "Shutter Doors": {
    risk: "Vehicle damage disrupts workflows, reduces loading capacity, and compromises environmental control.",
    benefit: "Robust barriers protect doors, maintain security, efficiency, and climate control, while avoiding repair downtime."
  },
  "Cold Store Walls": {
    risk: "Insulated panels are easily damaged, causing temperature loss, product spoilage, and high repair costs.",
    benefit: "Barriers prevent panel damage, preserve goods, reduce energy waste, and avoid operational disruption."
  },
  "Fire Hose Cabinets": {
    risk: "Impact damage can render firefighting equipment unusable, delaying emergency response.",
    benefit: "Barriers ensure cabinets remain accessible and operational, protecting staff, assets, and compliance."
  },
  "Columns (Structural / Mezzanine)": {
    risk: "Impacts from vehicles can damage structural or mezzanine columns, threatening building integrity.",
    benefit: "Impact-rated barriers absorb collisions, protect structures, and prevent costly facility repairs."
  },
  "Overhead Pipework / Cables": {
    risk: "Overhead utilities are often overlooked. Impacts can disrupt power, processing, or CCTV, causing downtime.",
    benefit: "Barriers protect critical infrastructure, ensuring uninterrupted power and operations."
  },
  "Loading Docks": {
    risk: "Forklifts risk falling 1–2m from raised docks, endangering operators and damaging equipment.",
    benefit: "Barriers eliminate fall hazards, safeguard operators, and maintain safe, continuous loading operations."
  },
  "Processing Machines": {
    risk: "Vehicle collisions can cause severe equipment damage, downtime, and injury or fatalities.",
    benefit: "Barriers protect machinery, prevent production halts, and safeguard employees from life-threatening risks."
  },
  "Electrical DBs": {
    risk: "Impact damage risks short circuits, outages, fires, and prolonged downtime from complex repairs.",
    benefit: "Barriers maintain power continuity, reduce outage risks, and mitigate fire hazards."
  }
};

// Helper function to load image and get dimensions
async function loadImageWithAspectRatio(imagePath: string): Promise<{ dataUrl: string; width: number; height: number }> {
  const response = await fetch(imagePath);
  const blob = await response.blob();
  
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    const img = new Image();
    
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      img.onload = () => {
        resolve({ dataUrl, width: img.width, height: img.height });
      };
      img.onerror = reject;
      img.src = dataUrl;
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

interface UserProfile {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  profileImageUrl?: string;
  phone?: string;
  jobTitle?: string;
  company?: string;
}

export async function generateSiteSurveyPdf(
  survey: SiteSurvey,
  areas: SurveyArea[],
  userProfile?: UserProfile
): Promise<void> {
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - (margin * 2);
  let yPosition = 0;

  // A-SAFE Brand Colors
  const yellowColor: [number, number, number] = [255, 199, 44]; // #FFC72C
  const blackColor: [number, number, number] = [0, 0, 0];
  const grayColor: [number, number, number] = [100, 100, 100];
  const lightGrayColor: [number, number, number] = [240, 240, 240];

  // Helper function to check if we need a new page
  const checkNewPage = (requiredSpace: number) => {
    if (yPosition + requiredSpace > pageHeight - margin) {
      pdf.addPage();
      yPosition = margin;
      addPageHeader();
      return true;
    }
    return false;
  };

  // Helper function to add subtle page header
  const addPageHeader = () => {
    pdf.setFillColor(...yellowColor);
    pdf.roundedRect(0, 0, pageWidth, 3, 0, 0, 'F');
  };

  // Professional Header with A-SAFE Logo
  yPosition = margin;
  
  // Add A-SAFE logo at top left
  try {
    const logoData = await loadImageWithAspectRatio(asafeLogoImg);
    const logoWidth = 40;
    const logoHeight = 15;
    pdf.addImage(logoData.dataUrl, 'PNG', margin, yPosition, logoWidth, logoHeight);
  } catch (error) {
    console.error('Failed to load logo:', error);
  }
  
  // Add company name and date at top right
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(...grayColor);
  const reportDate = survey.createdAt ? new Date(survey.createdAt).toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  }) : new Date().toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
  pdf.text(reportDate, pageWidth - margin, yPosition + 8, { align: 'right' });
  
  // Add survey reference number
  const surveyRef = `REF: SS-${survey.id.substring(0, 8).toUpperCase()}`;
  pdf.text(surveyRef, pageWidth - margin, yPosition + 13, { align: 'right' });
  
  yPosition += 25;

  // Add Company Logo if available
  if (survey.companyLogoUrl) {
    try {
      const companyLogoData = await loadImageWithAspectRatio(survey.companyLogoUrl);
      const logoMaxWidth = 60;
      const logoMaxHeight = 30;
      let logoDisplayWidth = logoMaxWidth;
      let logoDisplayHeight = logoMaxHeight;
      
      // Calculate aspect ratio to fit within max dimensions
      const aspectRatio = companyLogoData.width / companyLogoData.height;
      if (aspectRatio > logoMaxWidth / logoMaxHeight) {
        logoDisplayHeight = logoMaxWidth / aspectRatio;
      } else {
        logoDisplayWidth = logoMaxHeight * aspectRatio;
      }
      
      pdf.addImage(companyLogoData.dataUrl, 'PNG', 
        pageWidth / 2 - logoDisplayWidth / 2, 
        yPosition, 
        logoDisplayWidth, 
        logoDisplayHeight
      );
      yPosition += logoDisplayHeight + 10;
    } catch (error) {
      console.error('Failed to load company logo:', error);
    }
  }
  
  // Title Section with Yellow Accent
  pdf.setFillColor(...yellowColor);
  pdf.roundedRect(margin, yPosition, contentWidth, 20, 3, 3, 'F');
  
  pdf.setFontSize(24);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(...blackColor);
  pdf.text('SITE SAFETY ASSESSMENT REPORT', pageWidth / 2, yPosition + 8, { align: 'center' });
  
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(255, 255, 255);
  pdf.text(survey.facilityName.toUpperCase(), pageWidth / 2, yPosition + 16, { align: 'center' });
  
  yPosition += 26;
  pdf.setFontSize(14);
  pdf.setTextColor(...blackColor);
  pdf.text(survey.title, pageWidth / 2, yPosition, { align: 'center' });
  pdf.setFontSize(12);
  pdf.text(survey.facilityLocation, pageWidth / 2, yPosition + 6, { align: 'center' });

  // Facility Information & Assessment Conducted By Box
  yPosition += 12;
  
  // Calculate dynamic box height based on content
  let boxHeight = 35;
  if (userProfile?.profileImageUrl) {
    boxHeight = Math.max(65, boxHeight); // Make room for profile picture
  }
  if (survey.description) {
    const descriptionLines = pdf.splitTextToSize(survey.description, contentWidth / 2 - 15);
    boxHeight = Math.max(boxHeight, 35 + descriptionLines.length * 5);
  }
  // Add extra height for requested by information
  if (survey.requestedByName || survey.requestedByEmail) {
    let requestedByHeight = 25; // Base height for "Requested By:" header
    if (survey.requestedByName) requestedByHeight += 4;
    if (survey.requestedByPosition) requestedByHeight += 4;
    if (survey.requestedByEmail) requestedByHeight += 4;
    if (survey.requestedByMobile) requestedByHeight += 4;
    boxHeight = Math.max(boxHeight, boxHeight + requestedByHeight);
  }
  
  pdf.setDrawColor(...grayColor);
  pdf.setLineWidth(0.5);
  pdf.roundedRect(margin, yPosition, contentWidth, boxHeight, 3, 3, 'S');
  
  // Add vertical divider line in the middle
  const middleX = margin + contentWidth / 2;
  pdf.setDrawColor(...grayColor);
  pdf.line(middleX, yPosition, middleX, yPosition + boxHeight);
  
  // Left side - Facility Information
  let leftYPosition = yPosition + 8;
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'bold');
  pdf.text('FACILITY INFORMATION', margin + 5, leftYPosition);
  
  leftYPosition += 7;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.text(`Facility Name: ${survey.facilityName}`, margin + 5, leftYPosition);
  leftYPosition += 6;
  pdf.text(`Location: ${survey.facilityLocation}`, margin + 5, leftYPosition);
  leftYPosition += 6;
  const surveyDate = survey.createdAt ? new Date(survey.createdAt).toLocaleDateString() : new Date().toLocaleDateString();
  pdf.text(`Assessment Date: ${surveyDate}`, margin + 5, leftYPosition);

  if (survey.description) {
    leftYPosition += 7;
    const descriptionLines = pdf.splitTextToSize(survey.description, contentWidth / 2 - 15);
    pdf.text(descriptionLines, margin + 5, leftYPosition);
    leftYPosition += descriptionLines.length * 5;
  }
  
  // Add Requested By information if available
  if (survey.requestedByName || survey.requestedByEmail) {
    leftYPosition += 8;
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    pdf.text('Requested By:', margin + 5, leftYPosition);
    
    leftYPosition += 5;
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    
    if (survey.requestedByName) {
      pdf.text(survey.requestedByName, margin + 5, leftYPosition);
      leftYPosition += 4;
    }
    
    if (survey.requestedByPosition) {
      pdf.text(survey.requestedByPosition, margin + 5, leftYPosition);
      leftYPosition += 4;
    }
    
    if (survey.requestedByEmail) {
      pdf.text(survey.requestedByEmail, margin + 5, leftYPosition);
      leftYPosition += 4;
    }
    
    if (survey.requestedByMobile) {
      pdf.text(survey.requestedByMobile, margin + 5, leftYPosition);
    }
  }
  
  // Right side - Assessment Conducted By
  let rightYPosition = yPosition + 8;
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'bold');
  pdf.text('ASSESSMENT CONDUCTED BY', middleX + 5, rightYPosition);
  
  // Helper function to display consultant text only
  const displayConsultantTextOnly = (profile: UserProfile) => {
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    
    const fullName = `${profile.firstName || ''} ${profile.lastName || ''}`.trim() || 'Consultant';
    pdf.text(`Name: ${fullName}`, middleX + 5, rightYPosition);
    rightYPosition += 6;
    
    if (profile.jobTitle) {
      pdf.text(`Position: ${profile.jobTitle}`, middleX + 5, rightYPosition);
      rightYPosition += 6;
    }
    
    if (profile.company) {
      pdf.text(`Company: ${profile.company}`, middleX + 5, rightYPosition);
      rightYPosition += 6;
    }
    
    if (profile.email) {
      pdf.text(`Email: ${profile.email}`, middleX + 5, rightYPosition);
      rightYPosition += 6;
    }
    
    if (profile.phone) {
      pdf.text(`Mobile: ${profile.phone}`, middleX + 5, rightYPosition);
    }
  };
  
  if (userProfile) {
    rightYPosition += 7;
    
    // Add profile picture if available
    if (userProfile.profileImageUrl) {
      try {
        const profileImgData = await loadImageWithAspectRatio(userProfile.profileImageUrl);
        const imgSize = 20; // 20mm diameter for circular profile picture
        const imgX = middleX + 5;
        const imgY = rightYPosition - 2;
        const centerX = imgX + imgSize / 2;
        const centerY = imgY + imgSize / 2;
        const radius = imgSize / 2;
        
        // First, create a white background circle
        pdf.setFillColor(255, 255, 255);
        pdf.circle(centerX, centerY, radius, 'F');
        
        // Calculate image dimensions to cover the circle completely
        const aspectRatio = profileImgData.width / profileImgData.height;
        let finalWidth = imgSize;
        let finalHeight = imgSize;
        let offsetX = 0;
        let offsetY = 0;
        
        // Use cover strategy to fill the circle
        if (aspectRatio > 1) {
          // Wider than tall - scale by height
          finalHeight = imgSize;
          finalWidth = imgSize * aspectRatio;
          offsetX = -(finalWidth - imgSize) / 2;
        } else {
          // Taller than wide - scale by width
          finalWidth = imgSize;
          finalHeight = imgSize / aspectRatio;
          offsetY = -(finalHeight - imgSize) / 2;
        }
        
        // Add the image
        pdf.addImage(profileImgData.dataUrl, 'JPEG', imgX + offsetX, imgY + offsetY, finalWidth, finalHeight);
        
        // Create circular mask by drawing white segments around the circle
        pdf.setFillColor(255, 255, 255);
        
        // NO MASKING - The circular border will define the shape visually
        
        // Add single professional circular border
        pdf.setDrawColor(200, 200, 200); // Light gray border
        pdf.setLineWidth(0.5);
        pdf.circle(centerX, centerY, radius, 'S');
        
        // Consultant details next to picture with more spacing
        const textX = imgX + imgSize + 5; // Increased spacing from image
        let detailsY = rightYPosition + 2;
        
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(10);
        const fullName = `${userProfile.firstName || ''} ${userProfile.lastName || ''}`.trim() || 'Consultant';
        pdf.text(fullName, textX, detailsY);
        
        detailsY += 5;
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(9);
        if (userProfile.jobTitle) {
          pdf.text(userProfile.jobTitle, textX, detailsY);
          detailsY += 4;
        }
        if (userProfile.company) {
          pdf.text(userProfile.company, textX, detailsY);
          detailsY += 4;
        }
        if (userProfile.email) {
          pdf.text(userProfile.email, textX, detailsY);
          detailsY += 4;
        }
        if (userProfile.phone) {
          pdf.text(userProfile.phone, textX, detailsY);
        }
      } catch (error) {
        console.error('Failed to load profile picture:', error);
        // Fallback to text-only display
        displayConsultantTextOnly(userProfile);
      }
    } else {
      // No profile picture - display text only
      displayConsultantTextOnly(userProfile);
    }
  } else {
    // No user profile available
    rightYPosition += 7;
    pdf.setFont('helvetica', 'italic');
    pdf.setFontSize(9);
    pdf.text('Consultant information not available', middleX + 5, rightYPosition);
  }
  
  yPosition += boxHeight;

  // Executive Summary with Visual Risk Indicator
  yPosition += 15;
  pdf.setFillColor(...yellowColor);
  pdf.roundedRect(margin, yPosition, 5, 8, 1, 1, 'F');
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('EXECUTIVE SUMMARY', margin + 8, yPosition + 6);
  
  yPosition += 12;
  
  // Overall Risk Level with Color Coding
  const riskColors = {
    critical: [220, 38, 38] as [number, number, number],
    high: [239, 68, 68] as [number, number, number],
    medium: [251, 146, 60] as [number, number, number],
    low: [34, 197, 94] as [number, number, number]
  };
  
  const riskLevel = survey.overallRiskLevel || 'not assessed';
  const riskColor = riskColors[riskLevel as keyof typeof riskColors] || grayColor;
  
  // Risk Level Box
  pdf.setFillColor(...riskColor);
  pdf.roundedRect(margin, yPosition, contentWidth, 10, 3, 3, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.text(`OVERALL RISK LEVEL: ${riskLevel.toUpperCase()}`, pageWidth / 2, yPosition + 7, { align: 'center' });
  pdf.setTextColor(...blackColor);
  
  yPosition += 15;

  // Statistics Grid
  pdf.setFontSize(11);
  const statBoxWidth = (contentWidth - 10) / 3;
  
  // Areas Reviewed Box
  pdf.setDrawColor(...yellowColor);
  pdf.setLineWidth(1);
  pdf.roundedRect(margin, yPosition, statBoxWidth, 20, 2, 2, 'S');
  pdf.setFont('helvetica', 'bold');
  pdf.text('Areas Reviewed', margin + statBoxWidth/2, yPosition + 8, { align: 'center' });
  pdf.setFontSize(16);
  pdf.text(String(survey.totalAreasReviewed || 0), margin + statBoxWidth/2, yPosition + 15, { align: 'center' });
  
  // Impact Calculations Box
  pdf.roundedRect(margin + statBoxWidth + 5, yPosition, statBoxWidth, 20, 2, 2, 'S');
  pdf.setFontSize(11);
  pdf.text('Impact Calculations', margin + statBoxWidth + 5 + statBoxWidth/2, yPosition + 8, { align: 'center' });
  pdf.setFontSize(16);
  pdf.text(String(survey.totalImpactCalculations || 0), margin + statBoxWidth + 5 + statBoxWidth/2, yPosition + 15, { align: 'center' });
  
  // Critical Areas Box
  const criticalCount = (survey.riskBreakdown?.critical || 0) + (survey.riskBreakdown?.high || 0);
  pdf.roundedRect(margin + (statBoxWidth + 5) * 2, yPosition, statBoxWidth, 20, 2, 2, 'S');
  pdf.setFontSize(11);
  pdf.text('Critical/High Risk', margin + (statBoxWidth + 5) * 2 + statBoxWidth/2, yPosition + 8, { align: 'center' });
  pdf.setFontSize(16);
  pdf.setTextColor(...(criticalCount > 0 ? riskColors.high : blackColor));
  pdf.text(String(criticalCount), margin + (statBoxWidth + 5) * 2 + statBoxWidth/2, yPosition + 15, { align: 'center' });
  pdf.setTextColor(...blackColor);
  
  yPosition += 25;

  // Risk Distribution Chart
  if (survey.riskBreakdown) {
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Risk Distribution Analysis', margin, yPosition);
    yPosition += 8;
    
    const total = (survey.riskBreakdown.critical || 0) + (survey.riskBreakdown.high || 0) + 
                  (survey.riskBreakdown.medium || 0) + (survey.riskBreakdown.low || 0);
    
    if (total > 0) {
      const barHeight = 8;
      const barY = yPosition;
      let barX = margin;
      
      // Critical
      if (survey.riskBreakdown.critical > 0) {
        const width = (survey.riskBreakdown.critical / total) * contentWidth;
        pdf.setFillColor(...riskColors.critical);
        pdf.roundedRect(barX, barY, width, barHeight, 1, 1, 'F');
        barX += width;
      }
      
      // High
      if (survey.riskBreakdown.high > 0) {
        const width = (survey.riskBreakdown.high / total) * contentWidth;
        pdf.setFillColor(...riskColors.high);
        pdf.roundedRect(barX, barY, width, barHeight, 1, 1, 'F');
        barX += width;
      }
      
      // Medium
      if (survey.riskBreakdown.medium > 0) {
        const width = (survey.riskBreakdown.medium / total) * contentWidth;
        pdf.setFillColor(...riskColors.medium);
        pdf.roundedRect(barX, barY, width, barHeight, 1, 1, 'F');
        barX += width;
      }
      
      // Low
      if (survey.riskBreakdown.low > 0) {
        const width = (survey.riskBreakdown.low / total) * contentWidth;
        pdf.setFillColor(...riskColors.low);
        pdf.roundedRect(barX, barY, width, barHeight, 1, 1, 'F');
      }
      
      yPosition += barHeight + 5;
      
      // Legend
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      let legendX = margin;
      
      if (survey.riskBreakdown.critical > 0) {
        pdf.setFillColor(...riskColors.critical);
        pdf.roundedRect(legendX, yPosition, 3, 3, 0.5, 0.5, 'F');
        pdf.text(`Critical (${survey.riskBreakdown.critical})`, legendX + 5, yPosition + 2.5);
        legendX += 30;
      }
      
      if (survey.riskBreakdown.high > 0) {
        pdf.setFillColor(...riskColors.high);
        pdf.roundedRect(legendX, yPosition, 3, 3, 0.5, 0.5, 'F');
        pdf.text(`High (${survey.riskBreakdown.high})`, legendX + 5, yPosition + 2.5);
        legendX += 25;
      }
      
      if (survey.riskBreakdown.medium > 0) {
        pdf.setFillColor(...riskColors.medium);
        pdf.roundedRect(legendX, yPosition, 3, 3, 0.5, 0.5, 'F');
        pdf.text(`Medium (${survey.riskBreakdown.medium})`, legendX + 5, yPosition + 2.5);
        legendX += 30;
      }
      
      if (survey.riskBreakdown.low > 0) {
        pdf.setFillColor(...riskColors.low);
        pdf.roundedRect(legendX, yPosition, 3, 3, 0.5, 0.5, 'F');
        pdf.text(`Low (${survey.riskBreakdown.low})`, legendX + 5, yPosition + 2.5);
      }
      
      yPosition += 8;
    }
  }

  // Detailed Area Assessments - Start on new page
  pdf.addPage();
  yPosition = margin;
  addPageHeader();
  
  pdf.setFillColor(...yellowColor);
  pdf.roundedRect(margin, yPosition, 5, 10, 1, 1, 'F');
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text('DETAILED AREA ASSESSMENTS', margin + 8, yPosition + 7);
  yPosition += 15;

  // Process each area with enhanced formatting
  for (let i = 0; i < areas.length; i++) {
    const area = areas[i];
    
    // Check if we need a new page for this area
    checkNewPage(150); // Increased space for photos and products
    
    // Area Header with Number Badge
    pdf.setFillColor(...yellowColor);
    pdf.circle(margin + 5, yPosition + 3, 5, 'F');
    pdf.setTextColor(...blackColor);
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text(String(i + 1), margin + 5, yPosition + 5, { align: 'center' });
    
    pdf.setFontSize(14);
    pdf.text(area.areaName, margin + 15, yPosition + 5);
    yPosition += 10;
    
    // Area Information Grid
    pdf.setDrawColor(...grayColor);
    pdf.setLineWidth(0.3);
    
    // Zone and Type
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Zone: ${area.zoneName}`, margin + 5, yPosition);
    pdf.text(`Type: ${area.areaType === 'Other' ? area.customApplicationArea || 'Custom' : area.areaType}`, margin + 80, yPosition);
    yPosition += 6;
    
    // Risk and Condition Badges
    const areaRiskColor = riskColors[area.riskLevel as keyof typeof riskColors] || grayColor;
    
    // Risk Level Badge
    pdf.setFillColor(...areaRiskColor);
    pdf.roundedRect(margin + 5, yPosition, 40, 7, 2, 2, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'bold');
    pdf.text(`RISK: ${area.riskLevel?.toUpperCase() || 'N/A'}`, margin + 25, yPosition + 5, { align: 'center' });
    
    // Condition Badge
    const conditionColors = {
      critical: riskColors.critical,
      damaged: riskColors.high,
      unprotected: riskColors.medium,
      good: riskColors.low
    };
    const conditionColor = conditionColors[area.currentCondition as keyof typeof conditionColors] || grayColor;
    
    pdf.setFillColor(...conditionColor);
    pdf.roundedRect(margin + 50, yPosition, 50, 7, 2, 2, 'F');
    pdf.text(`CONDITION: ${area.currentCondition.toUpperCase()}`, margin + 75, yPosition + 5, { align: 'center' });
    pdf.setTextColor(...blackColor);
    
    yPosition += 12;
    
    // Issue Description
    if (area.issueDescription) {
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'italic');
      const issueLines = pdf.splitTextToSize(`Issue: ${area.issueDescription}`, contentWidth - 10);
      pdf.text(issueLines, margin + 5, yPosition);
      yPosition += issueLines.length * 4 + 3;
    }
    
    // Impact Calculation Section with Visual Enhancement
    if (area.calculatedJoules) {
      yPosition += 5;
      pdf.setFillColor(...lightGrayColor);
      pdf.roundedRect(margin, yPosition - 3, contentWidth, 35, 3, 3, 'F');
      
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.text('IMPACT ANALYSIS', margin + 5, yPosition + 3);
      yPosition += 8;
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      
      // Create columns for impact data
      const col1X = margin + 5;
      const col2X = margin + 70;
      const col3X = margin + 135;
      
      if (area.vehicleWeight) {
        pdf.text(`Vehicle Weight:`, col1X, yPosition);
        pdf.setFont('helvetica', 'bold');
        pdf.text(`${area.vehicleWeight} kg`, col1X + 30, yPosition);
        pdf.setFont('helvetica', 'normal');
      }
      
      if (area.vehicleSpeed) {
        pdf.text(`Vehicle Speed:`, col2X, yPosition);
        pdf.setFont('helvetica', 'bold');
        pdf.text(`${area.vehicleSpeed} km/h`, col2X + 30, yPosition);
        pdf.setFont('helvetica', 'normal');
      }
      
      if (area.impactAngle) {
        pdf.text(`Impact Angle:`, col3X, yPosition);
        pdf.setFont('helvetica', 'bold');
        pdf.text(`${area.impactAngle}°`, col3X + 30, yPosition);
        pdf.setFont('helvetica', 'normal');
      }
      
      yPosition += 8;
      
      // Calculated Energy with emphasis
      pdf.setFillColor(...yellowColor);
      pdf.roundedRect(margin + 5, yPosition - 2, contentWidth - 10, 8, 2, 2, 'F');
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`CALCULATED IMPACT ENERGY: ${area.calculatedJoules.toLocaleString()} JOULES`, pageWidth / 2, yPosition + 3, { align: 'center' });
      yPosition += 12;
    }
    
    // Risk Assessment & Benefits
    if (area.areaType && area.areaType !== 'Other' && applicationAreaData[area.areaType as keyof typeof applicationAreaData]) {
      const areaData = applicationAreaData[area.areaType as keyof typeof applicationAreaData];
      
      yPosition += 5;
      
      // Risk Box with rounded corners
      pdf.setDrawColor(...riskColors.high);
      pdf.setLineWidth(1);
      pdf.roundedRect(margin, yPosition, contentWidth/2 - 2.5, 35, 3, 3, 'S');
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(...riskColors.high);
      pdf.text('RISK', margin + 3, yPosition + 5);
      pdf.setTextColor(...blackColor);
      
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'normal');
      const riskLines = pdf.splitTextToSize(areaData.risk, contentWidth/2 - 8);
      pdf.text(riskLines, margin + 3, yPosition + 10);
      
      // Benefit Box with rounded corners
      pdf.setDrawColor(...riskColors.low);
      pdf.roundedRect(margin + contentWidth/2 + 2.5, yPosition, contentWidth/2 - 2.5, 35, 3, 3, 'S');
      
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(10);
      pdf.setTextColor(...riskColors.low);
      pdf.text('BENEFIT', margin + contentWidth/2 + 5.5, yPosition + 5);
      pdf.setTextColor(...blackColor);
      
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'normal');
      const benefitLines = pdf.splitTextToSize(areaData.benefit, contentWidth/2 - 8);
      pdf.text(benefitLines, margin + contentWidth/2 + 5.5, yPosition + 10);
      
      yPosition += 40;
    }
    
    // Reference Photos Section - Display thumbnails
    if (area.photosUrls && area.photosUrls.length > 0) {
      yPosition += 5;
      
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(...blackColor);
      pdf.text('Reference Images', margin, yPosition);
      yPosition += 8;
      
      // Display photos in a grid (3 per row)
      const photoWidth = 55;
      const photoHeight = 40;
      const photoSpacing = 5;
      let photoX = margin;
      let photoCount = 0;
      
      for (const photoUrl of area.photosUrls) {
        try {
          // Check if we need a new page for photos
          if (photoCount > 0 && photoCount % 3 === 0) {
            yPosition += photoHeight + photoSpacing;
            photoX = margin;
            checkNewPage(photoHeight + 10);
          }
          
          const imgResponse = await fetch(photoUrl);
          if (imgResponse.ok) {
            const imgBlob = await imgResponse.blob();
            const imgDataUrl = await new Promise<string>((resolve) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result as string);
              reader.readAsDataURL(imgBlob);
            });
            
            // Add rounded border around photo
            pdf.setDrawColor(...grayColor);
            pdf.setLineWidth(0.3);
            pdf.roundedRect(photoX, yPosition, photoWidth, photoHeight, 2, 2, 'S');
            
            // Add image thumbnail
            pdf.addImage(imgDataUrl, 'JPEG', photoX + 1, yPosition + 1, photoWidth - 2, photoHeight - 2);
            
            photoX += photoWidth + photoSpacing;
            photoCount++;
          }
        } catch (error) {
          console.error('Failed to load photo:', error);
        }
      }
      
      // Move position after photos
      yPosition += photoHeight + 10;
    }
    
    // Recommended Solutions with Detailed Product Information
    if (area.recommendedProducts && area.recommendedProducts.length > 0) {
      yPosition += 5;
      
      // Green header bar with rounded corners
      pdf.setFillColor(220, 252, 231); // Light green background
      pdf.roundedRect(margin, yPosition, contentWidth, 10, 2, 2, 'F');
      
      pdf.setTextColor(34, 139, 34); // Green text
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Recommended Safety Solutions', margin + 5, yPosition + 7);
      pdf.setTextColor(...blackColor);
      yPosition += 15;
      
      // Display ALL recommended products
      for (let prodIndex = 0; prodIndex < area.recommendedProducts.length; prodIndex++) {
        const product = area.recommendedProducts[prodIndex];
        checkNewPage(55); // More space for detailed product info
        
        // Product Card with rounded corners matching survey interface
        pdf.setFillColor(250, 250, 250);
        pdf.roundedRect(margin, yPosition, contentWidth, 45, 3, 3, 'F');
        pdf.setDrawColor(...yellowColor);
        pdf.setLineWidth(1);
        pdf.roundedRect(margin, yPosition, contentWidth, 45, 3, 3, 'S');
        
        // Try to load product image
        let imageAdded = false;
        if (product.imageUrl) {
          try {
            const productImgResponse = await fetch(product.imageUrl);
            if (productImgResponse.ok) {
              const productImgBlob = await productImgResponse.blob();
              const productImgDataUrl = await new Promise<string>((resolve) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result as string);
                reader.readAsDataURL(productImgBlob);
              });
              
              // Load and calculate actual image dimensions
              const img = new Image();
              img.src = productImgDataUrl;
              await new Promise((resolve) => {
                img.onload = resolve;
              });
              
              const actualAspectRatio = img.width / img.height;
              const maxBoxWidth = 35;
              const maxBoxHeight = 38;
              let imgBoxWidth: number;
              let imgBoxHeight: number;
              
              // Calculate box size maintaining aspect ratio
              if (actualAspectRatio > 1) {
                // Wider than tall
                imgBoxWidth = Math.min(maxBoxWidth, maxBoxHeight * actualAspectRatio);
                imgBoxHeight = imgBoxWidth / actualAspectRatio;
              } else {
                // Taller than wide or square
                imgBoxHeight = maxBoxHeight;
                imgBoxWidth = imgBoxHeight * actualAspectRatio;
              }
              
              const imgX = margin + 3;
              const imgY = yPosition + 3 + (maxBoxHeight - imgBoxHeight) / 2; // Center vertically
              
              // Draw border
              pdf.setDrawColor(...grayColor);
              pdf.setLineWidth(0.3);
              pdf.roundedRect(imgX, imgY, imgBoxWidth, imgBoxHeight, 2, 2, 'S');
              
              // Add image with correct aspect ratio
              const padding = 1;
              pdf.addImage(productImgDataUrl, 'PNG', imgX + padding, imgY + padding, 
                          imgBoxWidth - (padding * 2), imgBoxHeight - (padding * 2), undefined, 'FAST');
              imageAdded = true;
            }
          } catch (error) {
            console.error('Failed to load product image:', error);
          }
        }
        
        const textStartX = imageAdded ? margin + 37 : margin + 5;
        
        // Product Name
        pdf.setFontSize(13);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(...blackColor);
        pdf.text(product.productName, textStartX, yPosition + 10);
        
        // Impact Rating with visual indicator
        if (product.impactRating && area.calculatedJoules) {
          const safetyMargin = ((product.impactRating - area.calculatedJoules) / area.calculatedJoules * 100).toFixed(0);
          
          // Green "Rated" text
          pdf.setTextColor(34, 197, 94);
          pdf.setFontSize(11);
          pdf.setFont('helvetica', 'bold');
          pdf.text(`Rated: ${product.impactRating.toLocaleString()}J`, textStartX, yPosition + 18);
          
          // Safety margin with color logic: orange (0-20%), green (21%+)
          const marginValue = Number(safetyMargin);
          const marginColor: [number, number, number] = marginValue > 20 ? [34, 197, 94] : [255, 152, 0]; // Green or Orange
          
          pdf.setTextColor(...marginColor);
          pdf.setFontSize(10);
          pdf.setFont('helvetica', 'normal');
          const marginText = marginValue > 20 
            ? `(${safetyMargin}% safety margin)`
            : `(${safetyMargin}% margin - consider higher rated option)`;
          pdf.text(marginText, textStartX, yPosition + 25);
          pdf.setTextColor(...blackColor);
        }
        
        // Product Reason/Description
        if (product.reason) {
          pdf.setFontSize(9);
          pdf.setFont('helvetica', 'normal');
          pdf.setTextColor(...grayColor);
          const reasonLines = pdf.splitTextToSize(product.reason, contentWidth - (textStartX - margin) - 5);
          pdf.text(reasonLines, textStartX, yPosition + 33);
          pdf.setTextColor(...blackColor);
        }
        
        yPosition += 50;
      }
    }
    
    // Separator between areas
    yPosition += 10;
    if (i < areas.length - 1) {
      pdf.setDrawColor(...grayColor);
      pdf.setLineWidth(0.2);
      pdf.line(margin, yPosition, pageWidth - margin, yPosition);
      yPosition += 5;
    }
  }

  // Product Summary Table Page
  pdf.addPage();
  yPosition = margin;
  addPageHeader();
  
  pdf.setFillColor(...yellowColor);
  pdf.roundedRect(margin, yPosition, 5, 10, 1, 1, 'F');
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text('PRODUCT RECOMMENDATIONS SUMMARY', margin + 8, yPosition + 7);
  yPosition += 15;
  
  // Group products by area
  const productsByArea: {[areaName: string]: {products: any[], area: SurveyArea}} = {};
  areas.forEach(area => {
    if (area.recommendedProducts && area.recommendedProducts.length > 0) {
      productsByArea[area.areaName] = {
        products: area.recommendedProducts,
        area: area
      };
    }
  });
  
  // Table Header
  pdf.setFillColor(...lightGrayColor);
  pdf.roundedRect(margin, yPosition, contentWidth, 10, 2, 2, 'F');
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  pdf.text('AREA / PRODUCT', margin + 5, yPosition + 7);
  pdf.text('IMPACT RATING', margin + 100, yPosition + 7);
  pdf.text('SAFETY MARGIN', margin + 135, yPosition + 7);
  pdf.text('QTY', margin + 170, yPosition + 7, { align: 'center' });
  yPosition += 12;
  
  let totalProductCount = 0;
  
  // Product Rows
  Object.entries(productsByArea).forEach(([areaName, data]) => {
    checkNewPage(40);
    
    // Area Header Row
    pdf.setFillColor(255, 250, 240);
    pdf.roundedRect(margin, yPosition, contentWidth, 8, 1, 1, 'F');
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'bold');
    pdf.text(areaName.toUpperCase(), margin + 5, yPosition + 5);
    
    // Risk level badge
    const riskColor = riskColors[data.area.riskLevel as keyof typeof riskColors] || grayColor;
    pdf.setFillColor(...riskColor);
    pdf.roundedRect(margin + 120, yPosition + 1.5, 30, 5, 1, 1, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(7);
    pdf.text(data.area.riskLevel.toUpperCase(), margin + 135, yPosition + 4.5, { align: 'center' });
    pdf.setTextColor(...blackColor);
    
    yPosition += 10;
    
    // Products for this area
    data.products.forEach(product => {
      checkNewPage(12);
      
      // Product row
      pdf.setDrawColor(...lightGrayColor);
      pdf.setLineWidth(0.1);
      pdf.line(margin, yPosition, pageWidth - margin, yPosition);
      
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      
      // Product name (indented)
      const productName = product.productName || product.name || 'Product';
      const nameLines = pdf.splitTextToSize(productName, 90);
      pdf.text(nameLines, margin + 10, yPosition + 4);
      
      // Impact rating
      if (product.impactRating) {
        pdf.text(`${product.impactRating.toLocaleString()}J`, margin + 100, yPosition + 4);
        
        // Safety margin
        if (data.area.calculatedJoules) {
          const safetyMargin = ((product.impactRating - data.area.calculatedJoules) / data.area.calculatedJoules * 100).toFixed(0);
          const marginValue = Number(safetyMargin);
          const marginColor = marginValue > 20 ? [34, 197, 94] : [255, 152, 0];
          pdf.setTextColor(...marginColor as [number, number, number]);
          pdf.text(`${safetyMargin}%`, margin + 145, yPosition + 4);
          pdf.setTextColor(...blackColor);
        }
      }
      
      // Quantity (default 1)
      pdf.text('1', margin + 170, yPosition + 4, { align: 'center' });
      
      yPosition += 8;
      totalProductCount++;
    });
    
    yPosition += 5;
  });
  
  // Total Summary
  yPosition += 10;
  pdf.setFillColor(...yellowColor);
  pdf.roundedRect(margin, yPosition, contentWidth, 12, 2, 2, 'F');
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'bold');
  pdf.text(`TOTAL PRODUCTS RECOMMENDED: ${totalProductCount}`, margin + 5, yPosition + 8);
  pdf.text(`AREAS PROTECTED: ${Object.keys(productsByArea).length}`, pageWidth - margin - 60, yPosition + 8);
  
  yPosition += 20;
  
  // Investment Note
  pdf.setFillColor(240, 253, 244);
  pdf.roundedRect(margin, yPosition, contentWidth, 25, 3, 3, 'F');
  pdf.setDrawColor(34, 197, 94);
  pdf.setLineWidth(0.5);
  pdf.roundedRect(margin, yPosition, contentWidth, 25, 3, 3, 'S');
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  pdf.text('INVESTMENT IN SAFETY', margin + 5, yPosition + 8);
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'normal');
  const investmentText = 'The recommended safety barriers represent a strategic investment in workplace protection. Each product has been selected based on calculated impact requirements and provides certified protection against identified risks.';
  const investmentLines = pdf.splitTextToSize(investmentText, contentWidth - 10);
  pdf.text(investmentLines, margin + 5, yPosition + 14);
  
  // Recommendations Summary Page
  pdf.addPage();
  yPosition = margin;
  addPageHeader();
  
  pdf.setFillColor(...yellowColor);
  pdf.roundedRect(margin, yPosition, 5, 10, 1, 1, 'F');
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text('SAFETY IMPROVEMENT RECOMMENDATIONS', margin + 8, yPosition + 7);
  yPosition += 15;

  // PAS 13 Methodology Note
  pdf.setFillColor(255, 250, 230);
  pdf.roundedRect(margin, yPosition, contentWidth, 40, 3, 3, 'F');
  pdf.setDrawColor(...yellowColor);
  pdf.setLineWidth(1);
  pdf.roundedRect(margin, yPosition, contentWidth, 40, 3, 3, 'S');
  
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'bold');
  pdf.text('PAS 13 METHODOLOGY COMPLIANCE', margin + 5, yPosition + 8);
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  const pas13Message = 'This assessment follows PAS 13:2017 standards for workplace safety barrier impact testing. All recommended products are tested and certified to withstand specified impact energies, providing proven protection margins above calculated risk levels. A-SAFE barriers exceed minimum requirements to ensure maximum workplace safety.';
  const pas13Lines = pdf.splitTextToSize(pas13Message, contentWidth - 10);
  pdf.text(pas13Lines, margin + 5, yPosition + 15);
  yPosition += 45;

  // Key Safety Recommendations
  yPosition += 10;
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.text('KEY SAFETY RECOMMENDATIONS', margin, yPosition);
  yPosition += 8;
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  const recommendations = [
    '• Prioritize CRITICAL and HIGH risk areas for immediate barrier installation',
    '• Select barriers with minimum 20% safety margin above calculated impact energy for operational peace of mind',
    '• Consider higher-rated barriers for areas with variable vehicle speeds or weights',
    '• Implement comprehensive barrier systems rather than isolated protection points',
    '• Schedule regular safety assessments to identify new risk areas'
  ];
  
  for (const rec of recommendations) {
    checkNewPage(8);
    pdf.text(rec, margin + 5, yPosition);
    yPosition += 7;
  }

  // Next Steps
  yPosition += 10;
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.text('NEXT STEPS', margin, yPosition);
  yPosition += 8;
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  const steps = [
    '1. Review identified risk areas and recommended safety solutions',
    '2. Verify product specifications match your operational requirements',
    '3. Request detailed quotation for selected safety barrier systems',
    '4. Schedule professional site assessment for precise installation planning',
    '5. Arrange certified A-SAFE installation for guaranteed performance'
  ];
  
  for (const step of steps) {
    checkNewPage(8);
    pdf.text(step, margin + 5, yPosition);
    yPosition += 7;
  }

  // Footer with Contact Information
  yPosition = pageHeight - 30;
  pdf.setDrawColor(...grayColor);
  pdf.setLineWidth(0.5);
  pdf.line(margin, yPosition, pageWidth - margin, yPosition);
  
  yPosition += 5;
  pdf.setFillColor(...yellowColor);
  pdf.roundedRect(0, yPosition - 2, pageWidth, 27, 0, 0, 'F');
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(...blackColor);
  pdf.text('A-SAFE ENGAGE', pageWidth / 2, yPosition + 3, { align: 'center' });
  
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'normal');
  pdf.text('Pioneering Workplace Safety', pageWidth / 2, yPosition + 8, { align: 'center' });
  
  pdf.setFontSize(8);
  pdf.text(`Report Generated: ${new Date().toLocaleDateString()}`, pageWidth / 2, yPosition + 13, { align: 'center' });
  pdf.text('www.asafe.com', pageWidth / 2, yPosition + 18, { align: 'center' });

  // Save the PDF
  pdf.save(`A-SAFE_Site_Survey_${survey.facilityName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`);
}