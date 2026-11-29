package com.rikkaus.wealth.shared.openapi;

import io.swagger.v3.core.converter.AnnotatedType;
import io.swagger.v3.oas.models.SpecVersion;
import io.swagger.v3.oas.models.media.Schema;
import jakarta.annotation.Nullable;
import java.lang.annotation.Annotation;
import java.util.Arrays;
import java.util.List;
import java.util.Set;
import org.springdoc.core.customizers.PropertyCustomizer;
import org.springframework.stereotype.Component;

/**
 * Publishes a {@code @Nullable} object member as {@code anyOf: [$ref, {type: null}]}.
 *
 * <p>A response member annotated with {@code jakarta.annotation.Nullable} is how this API states that
 * the member is serialized as {@code null}. For a scalar swagger-core already publishes that as
 * {@code type: [string, "null"]}. For a member whose type is another schema it publishes a bare
 * {@code $ref} and the nullability is lost, so the generated client type would promise an object the
 * server does not always send. This customizer restores it in the only form OpenAPI 3.1 allows next to a
 * reference: the member is either that object or null.
 */
@Component
class NullableReferenceCustomizer implements PropertyCustomizer {

    private static final String NULL = "null";

    @Override
    @SuppressWarnings("rawtypes")
    public Schema customize(Schema property, AnnotatedType type) {
        if (property == null || property.get$ref() == null || !isNullable(type.getCtxAnnotations())) {
            return property;
        }
        Schema reference = new Schema<>().specVersion(SpecVersion.V31).$ref(property.get$ref());
        Schema nullType = new Schema<>().specVersion(SpecVersion.V31).types(Set.of(NULL));
        return new Schema<>()
                .specVersion(SpecVersion.V31)
                .description(property.getDescription())
                .anyOf(List.of(reference, nullType));
    }

    private static boolean isNullable(Annotation[] annotations) {
        return annotations != null
                && Arrays.stream(annotations).anyMatch(annotation -> annotation instanceof Nullable);
    }
}
