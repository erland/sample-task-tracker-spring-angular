package info.isaksson.erland.sampletracker.service;

import info.isaksson.erland.sampletracker.api.error.ApiBadRequestException;
import java.util.Collection;
import java.util.LinkedHashSet;
import java.util.Locale;
import java.util.Set;

final class ValidationSupport {

    private ValidationSupport() {
    }

    static String normalizeRequired(String value, String fieldName) {
        String normalized = normalizeOptional(value);
        if (normalized == null) {
            throw new ApiBadRequestException(fieldName + " must not be blank");
        }
        return normalized;
    }

    static String normalizeOptional(String value) {
        if (value == null) {
            return null;
        }
        String normalized = value.trim();
        return normalized.isEmpty() ? null : normalized;
    }

    static String normalizeUpper(String value, String fieldName) {
        return normalizeRequired(value, fieldName).toUpperCase(Locale.ROOT);
    }

    static String normalizeLower(String value, String fieldName) {
        return normalizeRequired(value, fieldName).toLowerCase(Locale.ROOT);
    }

    static <T> Set<T> requireDistinct(Collection<T> values, String fieldName) {
        Set<T> distinct = new LinkedHashSet<>();
        if (values == null) {
            return distinct;
        }
        for (T value : values) {
            if (!distinct.add(value)) {
                throw new ApiBadRequestException(fieldName + " contains duplicate value: " + value);
            }
        }
        return distinct;
    }
}
