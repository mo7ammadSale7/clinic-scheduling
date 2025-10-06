import { Injectable, BadRequestException } from '@nestjs/common';

export interface TimeValidationResult {
  isValid: boolean;
  error?: string;
  normalizedTime?: string;
}

export interface DateValidationResult {
  isValid: boolean;
  error?: string;
  normalizedDate?: Date;
  isWeekend?: boolean;
  isPastDate?: boolean;
}

@Injectable()
export class EdgeCaseHandlerService {
  /**
   * Validates and normalizes time strings, handling edge cases
   */
  validateAndNormalizeTime(timeString: string): TimeValidationResult {
    // Validate format
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(timeString)) {
      return {
        isValid: false,
        error: 'Time must be in HH:MM format (24-hour)',
      };
    }

    const [hours, minutes] = timeString.split(':').map(Number);

    // Handle edge cases
    if (hours === 0 && minutes === 0) {
      return {
        isValid: true,
        normalizedTime: '00:00',
      };
    }

    if (hours === 23 && minutes === 59) {
      return {
        isValid: true,
        normalizedTime: '23:59',
      };
    }

    // Normalize single digit hours
    const normalizedTime = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;

    return {
      isValid: true,
      normalizedTime,
    };
  }

  /**
   * Validates and normalizes dates, handling edge cases
   */
  validateAndNormalizeDate(dateString: string): DateValidationResult {
    const date = new Date(dateString);

    // Check if date is valid
    if (isNaN(date.getTime())) {
      return {
        isValid: false,
        error: 'Invalid date format. Use YYYY-MM-DD format',
      };
    }

    // Check if date is in the past (excluding today)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const inputDate = new Date(date);
    inputDate.setHours(0, 0, 0, 0);

    if (inputDate < today) {
      return {
        isValid: false,
        error: 'Cannot book appointments in the past',
        isPastDate: true,
      };
    }

    // Check if date is too far in the future (e.g., more than 1 year)
    const oneYearFromNow = new Date();
    oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);

    if (inputDate > oneYearFromNow) {
      return {
        isValid: false,
        error: 'Cannot book appointments more than 1 year in advance',
      };
    }

    // Check if it's a weekend (optional business rule)
    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6; // Sunday or Saturday

    return {
      isValid: true,
      normalizedDate: inputDate,
      isWeekend,
    };
  }

  /**
   * Handles midnight rollover in time calculations
   */
  handleMidnightRollover(
    startTime: string,
    endTime: string,
    duration: number,
  ): {
    crossesMidnight: boolean;
    adjustedEndTime: string;
    warning?: string;
  } {
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);

    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;

    // Check if appointment crosses midnight
    const crossesMidnight = endMinutes < startMinutes;

    if (crossesMidnight) {
      // Calculate end time for next day
      const totalMinutes = startMinutes + duration;
      const nextDayMinutes = totalMinutes - 24 * 60; // Subtract 24 hours

      const nextDayHour = Math.floor(nextDayMinutes / 60);
      const nextDayMin = nextDayMinutes % 60;

      const adjustedEndTime = `${nextDayHour.toString().padStart(2, '0')}:${nextDayMin.toString().padStart(2, '0')}`;

      return {
        crossesMidnight: true,
        adjustedEndTime,
        warning:
          'Appointment crosses midnight - this may not be supported by all scheduling systems',
      };
    }

    return {
      crossesMidnight: false,
      adjustedEndTime: endTime,
    };
  }

  /**
   * Validates appointment duration against business rules
   */
  validateAppointmentDuration(
    duration: number,
    serviceType: string,
  ): {
    isValid: boolean;
    error?: string;
    warning?: string;
  } {
    // Minimum duration check
    if (duration < 5) {
      return {
        isValid: false,
        error: 'Appointment duration must be at least 5 minutes',
      };
    }

    // Maximum duration check
    if (duration > 480) {
      // 8 hours
      return {
        isValid: false,
        error: 'Appointment duration cannot exceed 8 hours',
      };
    }

    // Service-specific duration validation
    if (serviceType === 'consultation' && duration > 120) {
      return {
        isValid: true,
        warning: 'Consultation appointments longer than 2 hours are unusual',
      };
    }

    if (serviceType === 'surgery' && duration < 30) {
      return {
        isValid: true,
        warning: 'Surgery appointments shorter than 30 minutes are unusual',
      };
    }

    return { isValid: true };
  }

  /**
   * Handles time zone edge cases (basic implementation)
   */
  handleTimeZoneEdgeCases(
    timeString: string,
    timezone?: string,
  ): {
    isValid: boolean;
    error?: string;
    utcTime?: string;
    localTime?: string;
  } {
    // Basic timezone validation
    if (timezone && !this.isValidTimezone(timezone)) {
      return {
        isValid: false,
        error: `Invalid timezone: ${timezone}`,
      };
    }

    // For now, assume all times are in the clinic's local timezone
    // In a production system, you would convert to UTC for storage
    return {
      isValid: true,
      localTime: timeString,
      utcTime: timeString, // Simplified - would need proper conversion
    };
  }

  /**
   * Validates business hours edge cases
   */
  validateBusinessHours(
    startTime: string,
    endTime: string,
    clinicHours: { start: string; end: string },
  ): {
    isValid: boolean;
    error?: string;
    warning?: string;
  } {
    // Check if appointment is within clinic hours
    if (startTime < clinicHours.start || endTime > clinicHours.end) {
      return {
        isValid: false,
        error: `Appointment time is outside clinic hours (${clinicHours.start}-${clinicHours.end})`,
      };
    }

    // Check for very early or very late appointments
    const [startHour] = startTime.split(':').map(Number);
    const [endHour] = endTime.split(':').map(Number);

    if (startHour < 6) {
      return {
        isValid: true,
        warning: 'Very early appointment - ensure staff availability',
      };
    }

    if (endHour > 22) {
      return {
        isValid: true,
        warning: 'Very late appointment - ensure staff availability',
      };
    }

    return { isValid: true };
  }

  /**
   * Handles buffer time edge cases
   */
  validateBufferTime(
    bufferTime: number,
    appointmentDuration: number,
  ): {
    isValid: boolean;
    error?: string;
    warning?: string;
  } {
    // Buffer time should not exceed 50% of appointment duration
    const maxBufferTime = Math.floor(appointmentDuration * 0.5);

    if (bufferTime > maxBufferTime) {
      return {
        isValid: false,
        error: `Buffer time (${bufferTime} minutes) cannot exceed 50% of appointment duration (${appointmentDuration} minutes)`,
      };
    }

    // Warn about very long buffer times
    if (bufferTime > 30) {
      return {
        isValid: true,
        warning: 'Long buffer time may reduce clinic efficiency',
      };
    }

    return { isValid: true };
  }

  /**
   * Validates parallel service capacity edge cases
   */
  validateParallelCapacity(
    maxParallelSlots: number,
    serviceType: string,
  ): {
    isValid: boolean;
    error?: string;
    warning?: string;
  } {
    if (maxParallelSlots < 1) {
      return {
        isValid: false,
        error: 'Maximum parallel slots must be at least 1',
      };
    }

    if (maxParallelSlots > 10) {
      return {
        isValid: true,
        warning: 'Very high parallel capacity - ensure adequate resources',
      };
    }

    // Service-specific capacity validation
    if (serviceType === 'surgery' && maxParallelSlots > 1) {
      return {
        isValid: true,
        warning: 'Surgery services typically require exclusive access',
      };
    }

    return { isValid: true };
  }

  /**
   * Helper method to validate timezone strings
   */
  private isValidTimezone(timezone: string): boolean {
    try {
      Intl.DateTimeFormat(undefined, { timeZone: timezone });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Comprehensive edge case validation for appointment creation
   */
  async validateAppointmentEdgeCases(dto: any): Promise<{
    isValid: boolean;
    errors: string[];
    warnings: string[];
  }> {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validate time format and edge cases
    const timeValidation = this.validateAndNormalizeTime(dto.startTime);
    if (!timeValidation.isValid) {
      errors.push(timeValidation.error!);
    }

    const endTimeValidation = this.validateAndNormalizeTime(dto.endTime);
    if (!endTimeValidation.isValid) {
      errors.push(endTimeValidation.error!);
    }

    // Validate date edge cases
    const dateValidation = this.validateAndNormalizeDate(dto.date);
    if (!dateValidation.isValid) {
      errors.push(dateValidation.error!);
    } else {
      if (dateValidation.isWeekend) {
        warnings.push('Appointment is scheduled for a weekend');
      }
    }

    // Check for midnight rollover
    if (timeValidation.isValid && endTimeValidation.isValid) {
      const midnightCheck = this.handleMidnightRollover(
        timeValidation.normalizedTime!,
        endTimeValidation.normalizedTime!,
        dto.duration || 30,
      );
      if (midnightCheck.crossesMidnight) {
        warnings.push(midnightCheck.warning!);
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }
}
