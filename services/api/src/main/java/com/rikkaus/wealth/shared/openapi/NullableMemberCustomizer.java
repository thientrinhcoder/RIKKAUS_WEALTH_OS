package com.rikkaus.wealth.shared.openapi;

import io.swagger.v3.core.converter.AnnotatedType;
import io.swagger.v3.oas.models.SpecVersion;
import io.swagger.v3.oas.models.media.Schema;
import jakarta.annotation.Nullable;
import java.lang.annotation.Annotation;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Set;
import org.springdoc.core.customizers.PropertyCustomizer;
import org.springframework.stereotype.Component;

/**
 * Completes what swagger-core publishes for a {@code @Nullable} response member.
 *
 * <p>A response member annotated with {@code jakarta.annotation.Nullable} is how this API states that
 * the member is serialized as {@code null}. For a plain scalar swagger-core already publishes that as
 * {@code type: [string, "null"]}. Two shapes need more:
 *
 * <ul>
 *   <li>A member whose type is another schema comes out as a bare {@code $ref} and the nullability is
 *       lost, so the generated client type would promise an object the server does not always send. It
 *       is rewritten to {@code anyOf: [$ref, {type: null}]}, the only form OpenAPI 3.1 allows next to a
 *       reference.
 *   <li>An enumerated member gets {@code type: [string, "null"]} but an {@code enum} without
 *       {@code null}, and JSON Schema checks {@code enum} on its own, so a validator would refuse the
 *       {@code null} the server sends. {@code null} is added to the enumeration.
 * </ul>
 */
@Component
class NullableMemberCustomizer implements PropertyCustomizer {

    private static final String NULL = "null";

    @Override
    @SuppressWarnings({"rawtypes", "unchecked"})
    public Schema customize(Schema property, AnnotatedType type) {
        if (property == null || !isNullable(type.getCtxAnnotations())) {
            return property;
        }
        if (property.get$ref() == null) {
            List values = property.getEnum();
            if (values != null && !values.isEmpty() && !values.contains(null)) {
                List withNull = new ArrayList(values);
                withNull.add(null);
                property.setEnum(withNull);
            }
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
