import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { router } from "expo-router";
import api from "../../utils/api";

const AddContact = () => {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    relationship: "",
  });

  const [loading, setLoading] = useState(false);

  const [errors, setErrors] = useState({
    name: "",
    phone: "",
  });

  const validateForm = () => {
    let valid = true;
    const newErrors = {
      name: "",
      phone: "",
    };

    if (!form.name.trim()) {
      newErrors.name = "Name is required";
      valid = false;
    }

    if (!form.phone.trim()) {
      newErrors.phone = "Phone number is required";
      valid = false;
    } else if (form.phone.trim().length < 10) {
      newErrors.phone = "Invalid phone number";
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);

      await api.addContact({
        name: form.name.trim(),
        phone: form.phone.trim(),
        relationship: form.relationship.trim(),
      });

      Alert.alert("Success", "Contact added successfully");

      router.back();
    } catch (error: any) {
      console.log("Add contact error:", error);

      Alert.alert(
        "Error",
        error?.response?.data?.message || "Failed to add contact"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backButton}>← Back</Text>
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Add Contact</Text>

          <View style={{ width: 60 }} />
        </View>

        {/* Form */}
        <View style={styles.form}>
          <Text style={styles.formLabel}>Trusted Person</Text>

          {/* Name */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Name</Text>

            <TextInput
              style={[
                styles.input,
                errors.name ? styles.inputError : null,
              ]}
              placeholder="e.g. Mom, John Doe"
              placeholderTextColor="#999"
              value={form.name}
              editable={!loading}
              onChangeText={(text) =>
                setForm({ ...form, name: text })
              }
            />

            {errors.name ? (
              <Text style={styles.errorText}>{errors.name}</Text>
            ) : null}
          </View>

          {/* Phone */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Phone Number</Text>

            <TextInput
              style={[
                styles.input,
                errors.phone ? styles.inputError : null,
              ]}
              placeholder="e.g. 0781234567"
              placeholderTextColor="#999"
              keyboardType="phone-pad"
              value={form.phone}
              editable={!loading}
              onChangeText={(text) =>
                setForm({ ...form, phone: text })
              }
            />

            {errors.phone ? (
              <Text style={styles.errorText}>{errors.phone}</Text>
            ) : null}
          </View>

          {/* Relationship */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>
              Relationship (Optional)
            </Text>

            <TextInput
              style={styles.input}
              placeholder="e.g. Sister, Friend"
              placeholderTextColor="#999"
              value={form.relationship}
              editable={!loading}
              onChangeText={(text) =>
                setForm({ ...form, relationship: text })
              }
            />
          </View>

          {/* Info */}
          <View style={styles.infoBox}>
            <Text style={styles.infoIcon}>ℹ️</Text>

            <Text style={styles.infoText}>
              This contact will receive emergency SMS alerts and
              your live location when triggered.
            </Text>
          </View>

          {/* Save Button */}
          <TouchableOpacity
            style={[
              styles.submitButton,
              loading && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>
                Save Contact
              </Text>
            )}
          </TouchableOpacity>

          {/* Cancel */}
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => router.back()}
            disabled={loading}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default AddContact;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9f9f9",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 14,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },

  backButton: {
    color: "#ff6b35",
    fontSize: 14,
    fontWeight: "600",
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2d1b3d",
  },

  form: {
    padding: 16,
  },

  formLabel: {
    fontSize: 12,
    color: "#888",
    marginBottom: 18,
    fontWeight: "700",
    textTransform: "uppercase",
  },

  field: {
    marginBottom: 20,
  },

  fieldLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
    color: "#2d1b3d",
  },

  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 14,
    color: "#2d1b3d",
  },

  inputError: {
    borderColor: "#ff6b35",
  },

  errorText: {
    marginTop: 5,
    fontSize: 12,
    color: "#ff6b35",
    fontWeight: "500",
  },

  infoBox: {
    backgroundColor: "#eef4ff",
    borderRadius: 10,
    padding: 14,
    flexDirection: "row",
    marginBottom: 24,
  },

  infoIcon: {
    fontSize: 16,
    marginRight: 8,
  },

  infoText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: "#2d1b3d",
  },

  submitButton: {
    backgroundColor: "#ff6b35",
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 12,
  },

  submitButtonDisabled: {
    opacity: 0.6,
  },

  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },

  cancelButton: {
    backgroundColor: "#eee",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },

  cancelButtonText: {
    color: "#666",
    fontSize: 15,
    fontWeight: "600",
  },
});