package com.rentora.service;

import com.rentora.exception.PolicyViolationException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

public class CategoryPolicyValidatorTest {

    private final CategoryPolicyValidator validator = new CategoryPolicyValidator(
            "weapon,firearm,gun,explosive,narcotic,drug,hazardous,counterfeit"
    );

    @Test
    @DisplayName("Clean product content passes policy validation")
    public void testCleanContentPasses() {
        assertDoesNotThrow(() -> validator.validateProductContent(
                "Sony A7 IV Camera with 24-70mm Lens",
                "Great camera for weddings and travel videos.",
                "Return with charged batteries."
        ));
    }

    @Test
    @DisplayName("Prohibited keywords in title throw PolicyViolationException")
    public void testProhibitedWordInTitleThrows() {
        PolicyViolationException ex = assertThrows(PolicyViolationException.class, () ->
                validator.validateProductContent(
                        "Military Tactical Gun Scope and Weapon Mount",
                        "High quality mounting bracket for rifles.",
                        "Standard terms."
                ));

        assertFalse(ex.getFieldErrors().isEmpty());
        assertEquals("title", ex.getFieldErrors().get(0).getField());
    }

    @Test
    @DisplayName("Prohibited keywords in description throw PolicyViolationException")
    public void testProhibitedWordInDescriptionThrows() {
        PolicyViolationException ex = assertThrows(PolicyViolationException.class, () ->
                validator.validateProductContent(
                        "Industrial Demolition Hammer",
                        "Use this powerful explosive power hammer for concrete.",
                        "Standard terms."
                ));

        assertFalse(ex.getFieldErrors().isEmpty());
        assertEquals("description", ex.getFieldErrors().get(0).getField());
    }
}
