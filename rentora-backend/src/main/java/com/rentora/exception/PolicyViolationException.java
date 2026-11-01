package com.rentora.exception;

import com.rentora.dto.FieldErrorItem;
import java.util.Collections;
import java.util.List;

public class PolicyViolationException extends RuntimeException {
    private final List<FieldErrorItem> fieldErrors;

    public PolicyViolationException(String message, String field, String detail) {
        super(message);
        this.fieldErrors = List.of(new FieldErrorItem(field, detail, null));
    }

    public PolicyViolationException(String message, List<FieldErrorItem> fieldErrors) {
        super(message);
        this.fieldErrors = fieldErrors != null ? fieldErrors : Collections.emptyList();
    }

    public List<FieldErrorItem> getFieldErrors() {
        return fieldErrors;
    }
}
