package com.rentora.service;

import com.rentora.domain.Category;
import com.rentora.dto.CategoryCreateRequest;
import com.rentora.dto.CategoryDto;
import com.rentora.exception.DuplicateEmailException;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.repository.CategoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final AuditService auditService;

    public CategoryService(CategoryRepository categoryRepository, AuditService auditService) {
        this.categoryRepository = categoryRepository;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public List<CategoryDto> getCategoryTree() {
        List<Category> rootCategories = categoryRepository.findByParentIsNullAndIsActiveTrueOrderByDisplayOrderAsc();
        return rootCategories.stream()
                .map(this::toTreeDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<CategoryDto> getAllFlat() {
        return categoryRepository.findAllByIsActiveTrueOrderByDisplayOrderAsc()
                .stream()
                .map(this::toFlatDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Set<UUID> getCategoryAndDescendantIds(String categorySlug) {
        Optional<Category> rootOpt = categoryRepository.findBySlugIgnoreCase(categorySlug);
        if (rootOpt.isEmpty()) {
            return Collections.emptySet();
        }

        Set<UUID> ids = new HashSet<>();
        collectDescendantIds(rootOpt.get(), ids);
        return ids;
    }

    private void collectDescendantIds(Category category, Set<UUID> ids) {
        ids.add(category.getCategoryId());
        for (Category child : category.getChildren()) {
            if (child.isActive()) {
                collectDescendantIds(child, ids);
            }
        }
    }

    @Transactional
    public CategoryDto createCategory(CategoryCreateRequest request, UUID adminId) {
        String normalizedSlug = request.getSlug().toLowerCase().trim();
        if (categoryRepository.existsBySlugIgnoreCase(normalizedSlug)) {
            throw new DuplicateEmailException("Category with slug '" + normalizedSlug + "' already exists");
        }

        Category parent = null;
        if (request.getParentId() != null) {
            parent = categoryRepository.findById(request.getParentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Parent category not found"));
        }

        Category category = new Category(
                UUID.randomUUID(),
                parent,
                request.getName().trim(),
                normalizedSlug,
                request.getDescription(),
                request.getIcon(),
                request.getDisplayOrder()
        );

        Category saved = categoryRepository.save(category);

        auditService.logAction(
                adminId,
                "CATEGORY_CREATED",
                "Category",
                saved.getCategoryId(),
                "{\"name\":\"" + saved.getName() + "\",\"slug\":\"" + saved.getSlug() + "\"}"
        );

        return toFlatDto(saved);
    }

    private CategoryDto toTreeDto(Category category) {
        CategoryDto dto = toFlatDto(category);
        if (category.getChildren() != null) {
            dto.setChildren(category.getChildren().stream()
                    .filter(Category::isActive)
                    .map(this::toTreeDto)
                    .collect(Collectors.toList()));
        }
        return dto;
    }

    public CategoryDto toFlatDto(Category category) {
        return new CategoryDto(
                category.getCategoryId(),
                category.getParent() != null ? category.getParent().getCategoryId() : null,
                category.getName(),
                category.getSlug(),
                category.getDescription(),
                category.getIcon(),
                category.getDisplayOrder()
        );
    }
}
