package com.rentora.dto;

import jakarta.validation.constraints.NotBlank;

public class GoogleAuthRequest {

    @NotBlank(message = "Google credential token is required")
    private String credential;

    private String email;
    private String name;

    public GoogleAuthRequest() {}

    public String getCredential() { return credential; }
    public void setCredential(String credential) { this.credential = credential; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
}
