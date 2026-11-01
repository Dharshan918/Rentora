package com.rentora.dto;

import java.util.UUID;

public class SocialProofResponse {
    private UUID productId;
    private long rentedTimesThisMonth;
    private boolean isTrending;
    private String condition;
    private boolean verifiedOwner;
    private boolean isNew;

    public SocialProofResponse() {}

    public SocialProofResponse(UUID productId, long rentedTimesThisMonth, boolean isTrending, String condition, boolean verifiedOwner, boolean isNew) {
        this.productId = productId;
        this.rentedTimesThisMonth = rentedTimesThisMonth;
        this.isTrending = isTrending;
        this.condition = condition;
        this.verifiedOwner = verifiedOwner;
        this.isNew = isNew;
    }

    public UUID getProductId() { return productId; }
    public void setProductId(UUID productId) { this.productId = productId; }

    public long getRentedTimesThisMonth() { return rentedTimesThisMonth; }
    public void setRentedTimesThisMonth(long rentedTimesThisMonth) { this.rentedTimesThisMonth = rentedTimesThisMonth; }

    public boolean isTrending() { return isTrending; }
    public void setTrending(boolean trending) { isTrending = trending; }

    public String getCondition() { return condition; }
    public void setCondition(String condition) { this.condition = condition; }

    public boolean isVerifiedOwner() { return verifiedOwner; }
    public void setVerifiedOwner(boolean verifiedOwner) { this.verifiedOwner = verifiedOwner; }

    public boolean isNew() { return isNew; }
    public void setNew(boolean aNew) { isNew = aNew; }
}
