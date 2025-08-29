import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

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
  let yPosition = margin;

  // Helper function to check if we need a new page
  const checkNewPage = (requiredSpace: number) => {
    if (yPosition + requiredSpace > pageHeight - margin) {
      pdf.addPage();
      yPosition = margin;
      return true;
    }
    return false;
  };

  // Add A-SAFE logo
  try {
    const logoResponse = await fetch('/asafe-logo.png');
    const logoBlob = await logoResponse.blob();
    const logoDataUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(logoBlob);
    });
    
    pdf.addImage(logoDataUrl, 'PNG', margin, yPosition, 40, 12);
  } catch (error) {
    console.error('Failed to load logo:', error);
    // Continue without logo
  }

  // Title and header
  yPosition += 20;
  pdf.setFontSize(22);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Site Survey Report', pageWidth / 2, yPosition, { align: 'center' });
  
  yPosition += 10;
  pdf.setFontSize(16);
  pdf.text(survey.title, pageWidth / 2, yPosition, { align: 'center' });

  // Facility Information
  yPosition += 15;
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`Facility: ${survey.facilityName}`, margin, yPosition);
  yPosition += 7;
  pdf.text(`Location: ${survey.facilityLocation}`, margin, yPosition);
  
  if (survey.description) {
    yPosition += 7;
    const descriptionLines = pdf.splitTextToSize(`Description: ${survey.description}`, contentWidth);
    pdf.text(descriptionLines, margin, yPosition);
    yPosition += descriptionLines.length * 5;
  }

  // Survey Date
  yPosition += 7;
  const surveyDate = survey.createdAt ? new Date(survey.createdAt).toLocaleDateString() : new Date().toLocaleDateString();
  pdf.text(`Survey Date: ${surveyDate}`, margin, yPosition);

  // Summary Statistics
  yPosition += 15;
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Survey Summary', margin, yPosition);
  
  yPosition += 8;
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'normal');
  
  // Overall Risk Level
  const riskColor = survey.overallRiskLevel === 'critical' ? [255, 0, 0] :
                   survey.overallRiskLevel === 'high' ? [255, 165, 0] :
                   survey.overallRiskLevel === 'medium' ? [255, 255, 0] :
                   [0, 255, 0];
  
  pdf.setTextColor(...riskColor as [number, number, number]);
  pdf.text(`Overall Risk Level: ${survey.overallRiskLevel?.toUpperCase() || 'NOT ASSESSED'}`, margin, yPosition);
  pdf.setTextColor(0, 0, 0);
  
  yPosition += 7;
  pdf.text(`Total Areas Reviewed: ${survey.totalAreasReviewed || 0}`, margin, yPosition);
  yPosition += 7;
  pdf.text(`Impact Calculations Performed: ${survey.totalImpactCalculations || 0}`, margin, yPosition);

  // Risk Breakdown
  if (survey.riskBreakdown) {
    yPosition += 10;
    pdf.setFont('helvetica', 'bold');
    pdf.text('Risk Level Distribution:', margin, yPosition);
    pdf.setFont('helvetica', 'normal');
    yPosition += 7;
    
    if (survey.riskBreakdown.critical > 0) {
      pdf.text(`• Critical: ${survey.riskBreakdown.critical} areas`, margin + 5, yPosition);
      yPosition += 5;
    }
    if (survey.riskBreakdown.high > 0) {
      pdf.text(`• High: ${survey.riskBreakdown.high} areas`, margin + 5, yPosition);
      yPosition += 5;
    }
    if (survey.riskBreakdown.medium > 0) {
      pdf.text(`• Medium: ${survey.riskBreakdown.medium} areas`, margin + 5, yPosition);
      yPosition += 5;
    }
    if (survey.riskBreakdown.low > 0) {
      pdf.text(`• Low: ${survey.riskBreakdown.low} areas`, margin + 5, yPosition);
      yPosition += 5;
    }
  }

  // Condition Breakdown
  if (survey.conditionBreakdown) {
    yPosition += 10;
    pdf.setFont('helvetica', 'bold');
    pdf.text('Condition Analysis:', margin, yPosition);
    pdf.setFont('helvetica', 'normal');
    yPosition += 7;
    
    if (survey.conditionBreakdown.critical > 0) {
      pdf.text(`• Critical Condition: ${survey.conditionBreakdown.critical} areas`, margin + 5, yPosition);
      yPosition += 5;
    }
    if (survey.conditionBreakdown.damaged > 0) {
      pdf.text(`• Damaged: ${survey.conditionBreakdown.damaged} areas`, margin + 5, yPosition);
      yPosition += 5;
    }
    if (survey.conditionBreakdown.unprotected > 0) {
      pdf.text(`• Unprotected: ${survey.conditionBreakdown.unprotected} areas`, margin + 5, yPosition);
      yPosition += 5;
    }
    if (survey.conditionBreakdown.good > 0) {
      pdf.text(`• Good Condition: ${survey.conditionBreakdown.good} areas`, margin + 5, yPosition);
      yPosition += 5;
    }
  }

  // Areas of Concern - Start on new page
  pdf.addPage();
  yPosition = margin;
  
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Areas of Concern', margin, yPosition);
  yPosition += 10;

  // Process each area
  for (let i = 0; i < areas.length; i++) {
    const area = areas[i];
    
    // Check if we need a new page for this area
    checkNewPage(80); // Estimate space needed for area details
    
    // Area Header
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.text(`${i + 1}. ${area.areaName}`, margin, yPosition);
    yPosition += 8;
    
    // Area Details
    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Zone: ${area.zoneName}`, margin + 5, yPosition);
    yPosition += 6;
    pdf.text(`Application Type: ${area.areaType === 'Other' ? area.customApplicationArea || 'Custom' : area.areaType}`, margin + 5, yPosition);
    yPosition += 6;
    
    // Risk Level and Condition
    const areaRiskColor = area.riskLevel === 'critical' ? [255, 0, 0] :
                         area.riskLevel === 'high' ? [255, 165, 0] :
                         area.riskLevel === 'medium' ? [255, 255, 0] :
                         [0, 255, 0];
    
    pdf.setTextColor(...areaRiskColor as [number, number, number]);
    pdf.text(`Risk Level: ${area.riskLevel?.toUpperCase() || 'NOT ASSESSED'}`, margin + 5, yPosition);
    pdf.setTextColor(0, 0, 0);
    yPosition += 6;
    
    pdf.text(`Current Condition: ${area.currentCondition}`, margin + 5, yPosition);
    yPosition += 6;
    
    // Issue Description
    if (area.issueDescription) {
      const issueLines = pdf.splitTextToSize(`Issue: ${area.issueDescription}`, contentWidth - 10);
      pdf.text(issueLines, margin + 5, yPosition);
      yPosition += issueLines.length * 5;
    }
    
    // Risk & Benefit Details (if applicable)
    if (area.areaType && area.areaType !== 'Other' && applicationAreaData[area.areaType as keyof typeof applicationAreaData]) {
      const areaData = applicationAreaData[area.areaType as keyof typeof applicationAreaData];
      
      yPosition += 8;
      pdf.setFont('helvetica', 'bold');
      pdf.text('Risk Assessment:', margin + 5, yPosition);
      yPosition += 6;
      pdf.setFont('helvetica', 'normal');
      const riskLines = pdf.splitTextToSize(areaData.risk, contentWidth - 15);
      pdf.text(riskLines, margin + 10, yPosition);
      yPosition += riskLines.length * 5;
      
      yPosition += 5;
      pdf.setFont('helvetica', 'bold');
      pdf.text('Safety Benefits:', margin + 5, yPosition);
      yPosition += 6;
      pdf.setFont('helvetica', 'normal');
      const benefitLines = pdf.splitTextToSize(areaData.benefit, contentWidth - 15);
      pdf.text(benefitLines, margin + 10, yPosition);
      yPosition += benefitLines.length * 5;
    }
    
    // Impact Calculation (if available)
    if (area.calculatedJoules) {
      yPosition += 8;
      pdf.setFont('helvetica', 'bold');
      pdf.text('Impact Analysis:', margin + 5, yPosition);
      yPosition += 6;
      pdf.setFont('helvetica', 'normal');
      
      if (area.vehicleWeight) {
        pdf.text(`Vehicle Weight: ${area.vehicleWeight} kg`, margin + 10, yPosition);
        yPosition += 5;
      }
      if (area.vehicleSpeed) {
        pdf.text(`Vehicle Speed: ${area.vehicleSpeed} km/h`, margin + 10, yPosition);
        yPosition += 5;
      }
      if (area.impactAngle) {
        pdf.text(`Impact Angle: ${area.impactAngle}°`, margin + 10, yPosition);
        yPosition += 5;
      }
      
      pdf.setFont('helvetica', 'bold');
      pdf.text(`Calculated Impact Energy: ${area.calculatedJoules} Joules`, margin + 10, yPosition);
      pdf.setFont('helvetica', 'normal');
      yPosition += 5;
    }
    
    // Product Recommendations
    if (area.productRecommendations && area.productRecommendations.length > 0) {
      yPosition += 8;
      pdf.setFont('helvetica', 'bold');
      pdf.text('Recommended Safety Solutions:', margin + 5, yPosition);
      yPosition += 6;
      pdf.setFont('helvetica', 'normal');
      
      area.productRecommendations.forEach((product) => {
        checkNewPage(15);
        pdf.text(`• ${product.productName}`, margin + 10, yPosition);
        yPosition += 5;
        if (product.impactRating) {
          pdf.text(`  Impact Rating: ${product.impactRating}J`, margin + 15, yPosition);
          yPosition += 5;
        }
        if (product.reason) {
          const reasonLines = pdf.splitTextToSize(`  ${product.reason}`, contentWidth - 20);
          pdf.text(reasonLines, margin + 15, yPosition);
          yPosition += reasonLines.length * 5;
        }
        yPosition += 2;
      });
    }
    
    // Reference Photos (if available)
    if (area.photosUrls && area.photosUrls.length > 0) {
      yPosition += 8;
      pdf.setFont('helvetica', 'bold');
      pdf.text('Reference Photos:', margin + 5, yPosition);
      yPosition += 8;
      
      // Note about photos
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'italic');
      pdf.text(`${area.photosUrls.length} photo(s) uploaded for this area`, margin + 10, yPosition);
      yPosition += 6;
      
      // Try to add photos if they're accessible
      for (const photoUrl of area.photosUrls) {
        try {
          checkNewPage(60); // Reserve space for photo
          
          // Attempt to load and add the image
          const imgResponse = await fetch(photoUrl);
          if (imgResponse.ok) {
            const imgBlob = await imgResponse.blob();
            const imgDataUrl = await new Promise<string>((resolve) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result as string);
              reader.readAsDataURL(imgBlob);
            });
            
            // Add image with max width of 80mm and proportional height
            pdf.addImage(imgDataUrl, 'JPEG', margin + 10, yPosition, 80, 50);
            yPosition += 55;
          }
        } catch (error) {
          console.error('Failed to load photo:', error);
          // Continue without this photo
        }
      }
    }
    
    // Add spacing between areas
    yPosition += 10;
  }

  // Footer on last page
  checkNewPage(20);
  yPosition = pageHeight - 20;
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'italic');
  pdf.text('Generated by A-SAFE ENGAGE Portal', pageWidth / 2, yPosition, { align: 'center' });
  yPosition += 5;
  pdf.text(`Report Date: ${new Date().toLocaleDateString()}`, pageWidth / 2, yPosition, { align: 'center' });

  // Save the PDF
  pdf.save(`Site_Survey_${survey.facilityName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`);
}