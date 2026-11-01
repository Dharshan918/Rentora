package com.rentora.service;

import com.rentora.dto.FieldErrorItem;
import com.rentora.exception.PolicyViolationException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@Component
public class CategoryPolicyValidator {

    private final List<String> prohibitedKeywords;

    public CategoryPolicyValidator(
            @Value("${rentora.marketplace.prohibited-keywords:weapon,firearm,gun,pistol,rifle,ammunition,explosive,narcotic,drug,hazardous,counterfeit,poison,dynamite}")
            String prohibitedKeywordsConfig) {
        this.prohibitedKeywords = Arrays.stream(prohibitedKeywordsConfig.split(","))
                .map(String::trim)
                .map(String::toLowerCase)
                .filter(s -> !s.isEmpty())
                .toList();
    }

    public void validateProductContent(String title, String description, String rentalTerms) {
        List<FieldErrorItem> errors = new ArrayList<>();

        checkField("title", title, errors);
        checkField("description", description, errors);
        checkField("rentalTerms", rentalTerms, errors);

        if (!errors.isEmpty()) {
            throw new PolicyViolationException("Listing contains prohibited items or language that violates marketplace safety policy", errors);
        }
    }

    private void checkField(String fieldName, String text, List<FieldErrorItem> errors) {
        if (text == null || text.isBlank()) {
            return;
        }

        String lowerText = text.toLowerCase();
        for (String keyword : prohibitedKeywords) {
            // Check word boundaries
            if (lowerText.matches(".*\\b" + java.util.regex.Pattern.quote(keyword) + "\\b.*")) {
                errors.add(new FieldErrorItem(
                        fieldName,
                        String.format("Content contains prohibited term '%s' which violates community safety standards", keyword),
                        keyword
                ));
                break;
            }
        }
    }

    public List<String> getProhibitedKeywords() {
        return prohibitedKeywords;
    }
}
