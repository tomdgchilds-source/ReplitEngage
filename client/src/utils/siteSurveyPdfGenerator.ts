import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import asafeHeaderImg from '../assets/asafe-header.png';
import asafeWarehouseImg from '../assets/asafe-warehouse.png';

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
  productRecommendations?: Array<{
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

export async function generateSiteSurveyPdf(
  survey: SiteSurvey,
  areas: SurveyArea[]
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
    pdf.rect(0, 0, pageWidth, 3, 'F');
  };

  // Add professional header image
  try {
    const headerImg = await fetch(asafeHeaderImg);
    const headerBlob = await headerImg.blob();
    const headerDataUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(headerBlob);
    });
    
    // Full width header image
    pdf.addImage(headerDataUrl, 'PNG', 0, 0, pageWidth, 50);
    yPosition = 55;
  } catch (error) {
    console.error('Failed to load header:', error);
    yPosition = margin;
  }

  // Title Section with Yellow Accent
  pdf.setFillColor(...yellowColor);
  pdf.rect(margin, yPosition, contentWidth, 12, 'F');
  
  pdf.setFontSize(20);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(...blackColor);
  pdf.text('SITE SAFETY ASSESSMENT REPORT', pageWidth / 2, yPosition + 8, { align: 'center' });
  
  yPosition += 18;
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'normal');
  pdf.text(survey.title, pageWidth / 2, yPosition, { align: 'center' });

  // Facility Information Box
  yPosition += 12;
  pdf.setDrawColor(...grayColor);
  pdf.setLineWidth(0.5);
  pdf.rect(margin, yPosition, contentWidth, 35, 'S');
  
  yPosition += 8;
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'bold');
  pdf.text('FACILITY INFORMATION', margin + 5, yPosition);
  
  yPosition += 7;
  pdf.setFont('helvetica', 'normal');
  pdf.text(`Facility Name: ${survey.facilityName}`, margin + 5, yPosition);
  yPosition += 6;
  pdf.text(`Location: ${survey.facilityLocation}`, margin + 5, yPosition);
  yPosition += 6;
  const surveyDate = survey.createdAt ? new Date(survey.createdAt).toLocaleDateString() : new Date().toLocaleDateString();
  pdf.text(`Assessment Date: ${surveyDate}`, margin + 5, yPosition);

  if (survey.description) {
    yPosition += 10;
    const descriptionLines = pdf.splitTextToSize(survey.description, contentWidth - 10);
    pdf.text(descriptionLines, margin + 5, yPosition);
    yPosition += descriptionLines.length * 5;
  }

  // Executive Summary with Visual Risk Indicator
  yPosition += 15;
  pdf.setFillColor(...yellowColor);
  pdf.rect(margin, yPosition, 5, 8, 'F');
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
  pdf.rect(margin, yPosition, contentWidth, 10, 'F');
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
  pdf.rect(margin, yPosition, statBoxWidth, 20, 'S');
  pdf.setFont('helvetica', 'bold');
  pdf.text('Areas Reviewed', margin + statBoxWidth/2, yPosition + 8, { align: 'center' });
  pdf.setFontSize(16);
  pdf.text(String(survey.totalAreasReviewed || 0), margin + statBoxWidth/2, yPosition + 15, { align: 'center' });
  
  // Impact Calculations Box
  pdf.rect(margin + statBoxWidth + 5, yPosition, statBoxWidth, 20, 'S');
  pdf.setFontSize(11);
  pdf.text('Impact Calculations', margin + statBoxWidth + 5 + statBoxWidth/2, yPosition + 8, { align: 'center' });
  pdf.setFontSize(16);
  pdf.text(String(survey.totalImpactCalculations || 0), margin + statBoxWidth + 5 + statBoxWidth/2, yPosition + 15, { align: 'center' });
  
  // Critical Areas Box
  const criticalCount = (survey.riskBreakdown?.critical || 0) + (survey.riskBreakdown?.high || 0);
  pdf.rect(margin + (statBoxWidth + 5) * 2, yPosition, statBoxWidth, 20, 'S');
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
        pdf.rect(barX, barY, width, barHeight, 'F');
        barX += width;
      }
      
      // High
      if (survey.riskBreakdown.high > 0) {
        const width = (survey.riskBreakdown.high / total) * contentWidth;
        pdf.setFillColor(...riskColors.high);
        pdf.rect(barX, barY, width, barHeight, 'F');
        barX += width;
      }
      
      // Medium
      if (survey.riskBreakdown.medium > 0) {
        const width = (survey.riskBreakdown.medium / total) * contentWidth;
        pdf.setFillColor(...riskColors.medium);
        pdf.rect(barX, barY, width, barHeight, 'F');
        barX += width;
      }
      
      // Low
      if (survey.riskBreakdown.low > 0) {
        const width = (survey.riskBreakdown.low / total) * contentWidth;
        pdf.setFillColor(...riskColors.low);
        pdf.rect(barX, barY, width, barHeight, 'F');
      }
      
      yPosition += barHeight + 5;
      
      // Legend
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      let legendX = margin;
      
      if (survey.riskBreakdown.critical > 0) {
        pdf.setFillColor(...riskColors.critical);
        pdf.rect(legendX, yPosition, 3, 3, 'F');
        pdf.text(`Critical (${survey.riskBreakdown.critical})`, legendX + 5, yPosition + 2.5);
        legendX += 30;
      }
      
      if (survey.riskBreakdown.high > 0) {
        pdf.setFillColor(...riskColors.high);
        pdf.rect(legendX, yPosition, 3, 3, 'F');
        pdf.text(`High (${survey.riskBreakdown.high})`, legendX + 5, yPosition + 2.5);
        legendX += 25;
      }
      
      if (survey.riskBreakdown.medium > 0) {
        pdf.setFillColor(...riskColors.medium);
        pdf.rect(legendX, yPosition, 3, 3, 'F');
        pdf.text(`Medium (${survey.riskBreakdown.medium})`, legendX + 5, yPosition + 2.5);
        legendX += 30;
      }
      
      if (survey.riskBreakdown.low > 0) {
        pdf.setFillColor(...riskColors.low);
        pdf.rect(legendX, yPosition, 3, 3, 'F');
        pdf.text(`Low (${survey.riskBreakdown.low})`, legendX + 5, yPosition + 2.5);
      }
      
      yPosition += 8;
    }
  }

  // Add warehouse image if space permits
  if (yPosition < pageHeight - 80) {
    try {
      const warehouseImg = await fetch(asafeWarehouseImg);
      const warehouseBlob = await warehouseImg.blob();
      const warehouseDataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(warehouseBlob);
      });
      
      yPosition += 10;
      pdf.addImage(warehouseDataUrl, 'PNG', margin, yPosition, contentWidth, contentWidth * 0.4);
      yPosition += contentWidth * 0.4 + 5;
    } catch (error) {
      console.error('Failed to load warehouse image:', error);
    }
  }

  // Detailed Area Assessments - Start on new page
  pdf.addPage();
  yPosition = margin;
  addPageHeader();
  
  pdf.setFillColor(...yellowColor);
  pdf.rect(margin, yPosition, 5, 10, 'F');
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text('DETAILED AREA ASSESSMENTS', margin + 8, yPosition + 7);
  yPosition += 15;

  // Process each area with enhanced formatting
  for (let i = 0; i < areas.length; i++) {
    const area = areas[i];
    
    // Check if we need a new page for this area
    checkNewPage(120);
    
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
      pdf.setFillColor(240, 240, 240);
      pdf.rect(margin, yPosition - 3, contentWidth, 35, 'F');
      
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
      pdf.rect(margin + 5, yPosition - 2, contentWidth - 10, 8, 'F');
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`CALCULATED IMPACT ENERGY: ${area.calculatedJoules} JOULES`, pageWidth / 2, yPosition + 3, { align: 'center' });
      yPosition += 12;
      
      // Safety Margin Analysis
      if (area.productRecommendations && area.productRecommendations.length > 0) {
        const recommendedProduct = area.productRecommendations[0];
        if (recommendedProduct.impactRating && area.calculatedJoules) {
          const safetyMargin = ((recommendedProduct.impactRating - area.calculatedJoules) / area.calculatedJoules * 100).toFixed(0);
          
          pdf.setFontSize(10);
          pdf.setFont('helvetica', 'normal');
          pdf.text('Safety Margin Analysis:', margin + 5, yPosition);
          yPosition += 5;
          
          if (Number(safetyMargin) > 50) {
            pdf.setTextColor(...riskColors.low);
            pdf.text(`✓ Excellent safety margin: ${safetyMargin}% above calculated impact`, margin + 10, yPosition);
          } else if (Number(safetyMargin) > 20) {
            pdf.setTextColor(...riskColors.medium);
            pdf.text(`⚠ Adequate safety margin: ${safetyMargin}% above calculated impact`, margin + 10, yPosition);
          } else {
            pdf.setTextColor(...riskColors.high);
            pdf.text(`⚠ Consider higher-rated barrier: Only ${safetyMargin}% safety margin`, margin + 10, yPosition);
          }
          pdf.setTextColor(...blackColor);
          yPosition += 8;
        }
      }
    }
    
    // Risk Assessment & Benefits
    if (area.areaType && area.areaType !== 'Other' && applicationAreaData[area.areaType as keyof typeof applicationAreaData]) {
      const areaData = applicationAreaData[area.areaType as keyof typeof applicationAreaData];
      
      yPosition += 5;
      
      // Risk Box
      pdf.setDrawColor(...riskColors.high);
      pdf.setLineWidth(0.5);
      pdf.rect(margin, yPosition, contentWidth/2 - 2.5, 35, 'S');
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(...riskColors.high);
      pdf.text('RISK', margin + 3, yPosition + 5);
      pdf.setTextColor(...blackColor);
      
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'normal');
      const riskLines = pdf.splitTextToSize(areaData.risk, contentWidth/2 - 8);
      pdf.text(riskLines, margin + 3, yPosition + 10);
      
      // Benefit Box
      pdf.setDrawColor(...riskColors.low);
      pdf.rect(margin + contentWidth/2 + 2.5, yPosition, contentWidth/2 - 2.5, 35, 'S');
      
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
    
    // Recommended Solutions with Product Details
    if (area.productRecommendations && area.productRecommendations.length > 0) {
      yPosition += 5;
      pdf.setFillColor(...yellowColor);
      pdf.rect(margin, yPosition, 5, 7, 'F');
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.text('RECOMMENDED SAFETY SOLUTIONS', margin + 8, yPosition + 5);
      yPosition += 10;
      
      for (const product of area.productRecommendations) {
        checkNewPage(25);
        
        // Product Card
        pdf.setDrawColor(...grayColor);
        pdf.setLineWidth(0.3);
        pdf.rect(margin + 5, yPosition, contentWidth - 10, 20, 'S');
        
        // Product Name
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'bold');
        pdf.text(product.productName, margin + 8, yPosition + 5);
        
        // Impact Rating Badge
        if (product.impactRating) {
          const ratingColor = product.impactRating >= area.calculatedJoules! * 1.5 ? riskColors.low :
                             product.impactRating >= area.calculatedJoules! * 1.2 ? riskColors.medium :
                             riskColors.high;
          
          pdf.setFillColor(...ratingColor);
          pdf.roundedRect(margin + contentWidth - 45, yPosition + 2, 35, 6, 2, 2, 'F');
          pdf.setTextColor(255, 255, 255);
          pdf.setFontSize(8);
          pdf.text(`${product.impactRating}J`, margin + contentWidth - 27.5, yPosition + 6, { align: 'center' });
          pdf.setTextColor(...blackColor);
        }
        
        // Product Reason
        if (product.reason) {
          pdf.setFontSize(9);
          pdf.setFont('helvetica', 'normal');
          const reasonLines = pdf.splitTextToSize(product.reason, contentWidth - 20);
          pdf.text(reasonLines, margin + 8, yPosition + 11);
        }
        
        yPosition += 23;
      }
    }
    
    // Reference Photos Note
    if (area.photosUrls && area.photosUrls.length > 0) {
      yPosition += 5;
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'italic');
      pdf.setTextColor(...grayColor);
      pdf.text(`${area.photosUrls.length} reference photo(s) documented for this area`, margin + 5, yPosition);
      pdf.setTextColor(...blackColor);
      yPosition += 5;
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

  // Recommendations Summary Page
  pdf.addPage();
  yPosition = margin;
  addPageHeader();
  
  pdf.setFillColor(...yellowColor);
  pdf.rect(margin, yPosition, 5, 10, 'F');
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text('SAFETY IMPROVEMENT RECOMMENDATIONS', margin + 8, yPosition + 7);
  yPosition += 15;

  // Key Message Box
  pdf.setFillColor(255, 250, 230);
  pdf.rect(margin, yPosition, contentWidth, 30, 'F');
  pdf.setDrawColor(...yellowColor);
  pdf.setLineWidth(1);
  pdf.rect(margin, yPosition, contentWidth, 30, 'S');
  
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'bold');
  pdf.text('PROTECTING YOUR WORKPLACE', margin + 5, yPosition + 8);
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  const keyMessage = 'A-SAFE barriers provide tested, certified protection that prevents accidents, reduces repair costs, and ensures continuous operations. Our solutions offer proven safety margins above calculated impact energies.';
  const messageLines = pdf.splitTextToSize(keyMessage, contentWidth - 10);
  pdf.text(messageLines, margin + 5, yPosition + 15);
  yPosition += 35;

  // Next Steps
  yPosition += 10;
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.text('NEXT STEPS', margin, yPosition);
  yPosition += 8;
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  const steps = [
    '1. Review identified risk areas and prioritize critical/high-risk zones',
    '2. Consider recommended safety barriers with appropriate impact ratings',
    '3. Ensure selected products provide adequate safety margins (minimum 20% above calculated impact)',
    '4. Contact A-SAFE for detailed quotation and installation planning',
    '5. Schedule professional installation by certified A-SAFE technicians'
  ];
  
  for (const step of steps) {
    checkNewPage(10);
    pdf.text(step, margin + 5, yPosition);
    yPosition += 6;
  }

  // Footer with Contact Information
  yPosition = pageHeight - 30;
  pdf.setDrawColor(...grayColor);
  pdf.setLineWidth(0.5);
  pdf.line(margin, yPosition, pageWidth - margin, yPosition);
  
  yPosition += 5;
  pdf.setFillColor(...yellowColor);
  pdf.rect(0, yPosition - 2, pageWidth, 27, 'F');
  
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