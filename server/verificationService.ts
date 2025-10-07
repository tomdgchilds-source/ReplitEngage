import crypto from 'crypto';
import { storage } from './storage';
import { emailService } from './emailService';
import { whatsappService } from './whatsappService';

class VerificationService {
  private generateOTP(): string {
    return crypto.randomInt(100000, 999999).toString();
  }

  private canResendOTP(lastOtpSent?: Date | null): boolean {
    if (!lastOtpSent) return true;
    const timeSinceLastOtp = Date.now() - new Date(lastOtpSent).getTime();
    return timeSinceLastOtp > 60000; // 1 minute rate limiting
  }

  async sendVerificationCode(userId: string, method: 'email' | 'whatsapp'): Promise<{ success: boolean; message: string }> {
    try {
      // Bypass in development mode
      if (process.env.NODE_ENV === 'development') {
        console.log('Development mode: Bypassing verification code send for user', userId);
        return { success: true, message: 'Verification bypassed in development mode' };
      }
      
      const user = await storage.getUser(userId);
      if (!user) {
        return { success: false, message: 'User not found' };
      }

      // Check if already verified
      if (user.emailVerified && method === 'email') {
        return { success: false, message: 'Email already verified' };
      }

      // Check rate limiting
      if (!this.canResendOTP(user.lastOtpSent)) {
        return { success: false, message: 'Please wait 1 minute before requesting a new code' };
      }

      // Generate new OTP
      const otpCode = this.generateOTP();
      const otpExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

      // Update user with OTP details
      await storage.updateUser(userId, {
        otpCode,
        otpExpiry,
        otpAttempts: 0,
        lastOtpSent: new Date(),
        verificationMethod: method
      });

      // Send verification code
      if (method === 'email') {
        const emailContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background-color: #FFC72C; padding: 20px; text-align: center;">
              <h1 style="color: #000000; margin: 0;">A-SAFE ENGAGE</h1>
              <p style="color: #000000; margin: 10px 0 0 0;">Employee Verification</p>
            </div>
            <div style="padding: 30px; background-color: #f5f5f5;">
              <h2 style="color: #333;">Welcome to A-SAFE ENGAGE</h2>
              <p style="color: #666; line-height: 1.6;">
                Hello ${user.firstName || 'Team Member'},
              </p>
              <p style="color: #666; line-height: 1.6;">
                Your verification code is:
              </p>
              <div style="background-color: #ffffff; border: 2px solid #FFC72C; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px;">
                <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #000000;">${otpCode}</span>
              </div>
              <p style="color: #666; line-height: 1.6;">
                This code will expire in 15 minutes. Please do not share this code with anyone.
              </p>
              <p style="color: #666; line-height: 1.6;">
                If you did not request this verification, please contact your IT administrator immediately.
              </p>
              <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
              <p style="color: #999; font-size: 12px; text-align: center;">
                This is an automated message from A-SAFE ENGAGE. Access is restricted to A-SAFE employees only.
              </p>
            </div>
            <div style="background-color: #000000; padding: 15px; text-align: center;">
              <p style="color: #FFC72C; margin: 0; font-size: 14px;">
                © 2025 A-SAFE. Pioneering Workplace Safety.
              </p>
            </div>
          </div>
        `;

        const sent = await emailService.sendEmail(
          user.email!,
          'A-SAFE ENGAGE - Verification Code',
          emailContent
        );

        if (!sent) {
          // Fallback to console for development
          console.log(`[VERIFICATION] Email verification code for ${user.email}: ${otpCode}`);
          return { success: true, message: 'Verification code sent (check console in development)' };
        }
      } else if (method === 'whatsapp') {
        const message = `*A-SAFE ENGAGE Verification*\n\nYour verification code is: *${otpCode}*\n\nThis code will expire in 15 minutes.\n\nIf you did not request this, please contact IT support immediately.`;
        
        const sent = await whatsappService.sendWhatsAppMessage(
          user.phone || '',
          message
        );

        if (!sent) {
          // Fallback to console for development
          console.log(`[VERIFICATION] WhatsApp verification code for ${user.phone}: ${otpCode}`);
          return { success: true, message: 'Verification code sent (check console in development)' };
        }
      }

      return { success: true, message: `Verification code sent via ${method}` };
    } catch (error) {
      console.error('Error sending verification code:', error);
      return { success: false, message: 'Failed to send verification code' };
    }
  }

  async verifyCode(userId: string, code: string): Promise<{ success: boolean; message: string }> {
    try {
      // Bypass in development mode
      if (process.env.NODE_ENV === 'development') {
        console.log('Development mode: Auto-verifying user', userId);
        await storage.updateUser(userId, {
          emailVerified: true,
          phoneVerified: true,
          profileCompleted: true,
          mustCompleteProfile: false
        });
        return { success: true, message: 'Verification bypassed in development mode' };
      }
      
      const user = await storage.getUser(userId);
      if (!user) {
        return { success: false, message: 'User not found' };
      }

      // Check if already verified
      if (user.emailVerified) {
        return { success: true, message: 'Already verified' };
      }

      // Check attempts
      if (user.otpAttempts && user.otpAttempts >= 5) {
        return { success: false, message: 'Too many attempts. Please request a new code.' };
      }

      // Check expiry
      if (!user.otpExpiry || new Date() > new Date(user.otpExpiry)) {
        return { success: false, message: 'Verification code has expired' };
      }

      // Verify code
      if (user.otpCode !== code) {
        await storage.updateUser(userId, {
          otpAttempts: (user.otpAttempts || 0) + 1
        });
        return { success: false, message: 'Invalid verification code' };
      }

      // Mark as verified
      await storage.updateUser(userId, {
        emailVerified: true,
        phoneVerified: user.verificationMethod === 'whatsapp',
        otpCode: null,
        otpExpiry: null,
        otpAttempts: 0
      });

      return { success: true, message: 'Verification successful' };
    } catch (error) {
      console.error('Error verifying code:', error);
      return { success: false, message: 'Verification failed' };
    }
  }

  async checkVerificationStatus(userId: string): Promise<{
    isVerified: boolean;
    profileCompleted: boolean;
    mustCompleteProfile: boolean;
  }> {
    try {
      // Bypass verification in development mode
      if (process.env.NODE_ENV === 'development') {
        console.log('Development mode: Bypassing verification for user', userId);
        return {
          isVerified: true,
          profileCompleted: true,
          mustCompleteProfile: false
        };
      }
      
      const user = await storage.getUser(userId);
      if (!user) {
        return {
          isVerified: false,
          profileCompleted: false,
          mustCompleteProfile: true
        };
      }

      return {
        isVerified: !!user.emailVerified,
        profileCompleted: !!user.profileCompleted,
        mustCompleteProfile: !!user.mustCompleteProfile
      };
    } catch (error) {
      console.error('Error checking verification status:', error);
      return {
        isVerified: false,
        profileCompleted: false,
        mustCompleteProfile: true
      };
    }
  }

  async completeProfile(userId: string, profileData: any): Promise<{ success: boolean; message: string }> {
    try {
      await storage.updateUser(userId, {
        ...profileData,
        profileCompleted: true,
        mustCompleteProfile: false
      });

      return { success: true, message: 'Profile completed successfully' };
    } catch (error) {
      console.error('Error completing profile:', error);
      return { success: false, message: 'Failed to complete profile' };
    }
  }
}

export const verificationService = new VerificationService();