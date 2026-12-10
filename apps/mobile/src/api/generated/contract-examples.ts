/**
 * Generated from services/api/openapi/openapi.json by scripts/generate-api-contract.mjs.
 * Do not edit: run `npm run api:generate` after the contract changes.
 */

/** 75 examples, copied verbatim from the contract. */
export const contractExamples = {
  "GET /api/v1/settings/exchange-rate": {
    "200": {
      "contentType": "application/json",
      "examples": {
        "no rate declared yet": {
          "baseCurrency": "VND",
          "usdToVndRate": null,
          "effectiveDate": null,
          "updatedAt": null
        },
        "a declared rate": {
          "baseCurrency": "VND",
          "usdToVndRate": 25100,
          "effectiveDate": "2026-09-12",
          "updatedAt": "2026-09-12T02:42:11.503Z"
        }
      }
    }
  },
  "PUT /api/v1/settings/exchange-rate": {
    "400": {
      "contentType": "application/problem+json",
      "examples": {
        "effective date in the future": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Request validation failed.",
          "instance": "/api/v1/settings/exchange-rate",
          "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
          "errors": [
            {
              "field": "effectiveDate",
              "message": "must not be in the future"
            }
          ]
        }
      }
    }
  },
  "PUT /api/v1/profile": {
    "400": {
      "contentType": "application/problem+json",
      "examples": {
        "blank display name": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Request validation failed.",
          "instance": "/api/v1/profile",
          "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
          "errors": [
            {
              "field": "displayName",
              "message": "must not be blank"
            }
          ]
        }
      }
    }
  },
  "POST /api/v1/me/invitation-acceptance": {
    "409": {
      "contentType": "application/problem+json",
      "examples": {
        "already accepted": {
          "type": "urn:rikkaus:problem:invitation-already-accepted",
          "title": "Invitation already accepted",
          "status": 409,
          "detail": "Invitation already accepted.",
          "instance": "/api/v1/me/invitation-acceptance",
          "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83"
        }
      }
    }
  },
  "GET /api/v1/liabilities": {
    "200": {
      "contentType": "application/json",
      "examples": {
        "an empty catalog, or nothing matches the search": [],
        "a mortgage with collateral and a card balance": [
          {
            "id": "9d2f4c81-0a6e-4b73-b5c2-3e8f1d7a6c45",
            "name": "Thẻ tín dụng Techcombank",
            "category": "CREDIT_CARD_BALANCE",
            "outstandingBalance": 38500000,
            "currency": "VND",
            "usdToVndRate": null,
            "rateEffectiveDate": null,
            "interestRate": null,
            "startDate": null,
            "maturityDate": null,
            "recurringPaymentAmount": null,
            "recurringPaymentFrequency": null,
            "nextPaymentDate": "2026-11-25",
            "collateralAssetId": null,
            "notes": null,
            "createdAt": "2026-11-14T10:42:11.503Z",
            "updatedAt": "2026-11-14T10:42:11.503Z"
          },
          {
            "id": "5c0e2b7a-91d4-4f3e-8a6b-7d2c1e9f4a30",
            "name": "Vay mua nhà Vietcombank",
            "category": "BANK_LOAN",
            "outstandingBalance": 2400000000,
            "currency": "VND",
            "usdToVndRate": null,
            "rateEffectiveDate": null,
            "interestRate": 8.5,
            "startDate": "2024-03-15",
            "maturityDate": "2044-03-15",
            "recurringPaymentAmount": 23500000,
            "recurringPaymentFrequency": "MONTHLY",
            "nextPaymentDate": "2026-12-05",
            "collateralAssetId": "a81d4f27-6c3e-4b19-8f55-0d2e7c9a3b64",
            "notes": "Thế chấp căn hộ Thảo Điền.",
            "createdAt": "2026-11-14T10:40:02.117Z",
            "updatedAt": "2026-11-14T10:40:02.117Z"
          }
        ]
      }
    },
    "400": {
      "contentType": "application/problem+json",
      "examples": {
        "an unknown category": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Request validation failed.",
          "instance": "/api/v1/liabilities",
          "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
          "errors": [
            {
              "field": "category",
              "message": "must be one of BANK_LOAN, PERSONAL_LOAN, MARGIN_LOAN, CREDIT_CARD_BALANCE, GUARANTEE_OBLIGATION, OTHER_LIABILITY"
            }
          ]
        }
      }
    }
  },
  "POST /api/v1/liabilities": {
    "400": {
      "contentType": "application/problem+json",
      "examples": {
        "collateral the viewer does not own": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Request validation failed.",
          "instance": "/api/v1/liabilities",
          "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
          "errors": [
            {
              "field": "collateralAssetId",
              "message": "must identify an asset the signed-in user owns"
            }
          ]
        },
        "maturity before the start date": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Request validation failed.",
          "instance": "/api/v1/liabilities",
          "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
          "errors": [
            {
              "field": "maturityDate",
              "message": "must not be before the start date"
            }
          ]
        }
      }
    }
  },
  "GET /api/v1/goals": {
    "200": {
      "contentType": "application/json",
      "examples": {
        "no goals yet, or nothing matches the search": [],
        "two goals": [
          {
            "id": "5c2e7d31-9a4f-4b8e-a1d6-3f7b2c9e8a40",
            "name": "Quỹ dự phòng 6 tháng",
            "type": "EMERGENCY_FUND",
            "currency": "VND",
            "targetAmount": 270000000,
            "currentAllocatedAmount": 90000000,
            "targetDate": "2027-06-30",
            "plannedMonthlyContribution": 15000000,
            "expectedAnnualReturnPercent": 3,
            "createdAt": "2026-11-14T10:35:40.512Z",
            "updatedAt": "2026-11-14T10:35:40.512Z"
          },
          {
            "id": "9d4b1f68-2c7e-4a35-b8f0-6e1a5d3c7b92",
            "name": "Mua căn hộ",
            "type": "HOME_PURCHASE",
            "currency": "VND",
            "targetAmount": 3500000000,
            "currentAllocatedAmount": 1200000000,
            "targetDate": "2030-12-31",
            "plannedMonthlyContribution": 25000000,
            "expectedAnnualReturnPercent": 7,
            "createdAt": "2026-11-14T10:36:02.118Z",
            "updatedAt": "2026-11-14T10:36:02.118Z"
          }
        ]
      }
    },
    "400": {
      "contentType": "application/problem+json",
      "examples": {
        "an unknown type": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Request validation failed.",
          "instance": "/api/v1/goals",
          "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
          "errors": [
            {
              "field": "type",
              "message": "must be one of EMERGENCY_FUND, HOME_PURCHASE, EDUCATION, RETIREMENT, NET_WORTH_GROWTH, DEBT_REDUCTION, OTHER_GOAL"
            }
          ]
        }
      }
    }
  },
  "POST /api/v1/goals": {
    "400": {
      "contentType": "application/problem+json",
      "examples": {
        "target amount of zero": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Request validation failed.",
          "instance": "/api/v1/goals",
          "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
          "errors": [
            {
              "field": "targetAmount",
              "message": "must be greater than zero"
            }
          ]
        },
        "allocated more than the target": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Request validation failed.",
          "instance": "/api/v1/goals",
          "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
          "errors": [
            {
              "field": "currentAllocatedAmount",
              "message": "must not exceed the target amount"
            }
          ]
        },
        "target date not after today": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Request validation failed.",
          "instance": "/api/v1/goals",
          "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
          "errors": [
            {
              "field": "targetDate",
              "message": "must be after today"
            }
          ]
        }
      }
    }
  },
  "GET /api/v1/feedback": {
    "200": {
      "contentType": "application/json",
      "examples": {
        "no feedback yet": [],
        "a bug report and an uncategorised wish": [
          {
            "id": "4b7e2c19-8a3d-4f60-9e15-2c8d7a1f5b36",
            "screen": "catalog/assets",
            "category": "BUG",
            "message": "Màn hình danh mục tài sản không hiển thị tỷ giá cập nhật 12/09/2026 sau khi lưu.",
            "createdAt": "2026-11-14T11:52:07.318204Z"
          },
          {
            "id": "d2a91f47-3c6e-4b08-8f5d-71e0b9c4a623",
            "screen": "dashboard",
            "category": null,
            "message": "Mong có biểu đồ dòng tiền theo quý.",
            "createdAt": "2026-11-14T11:47:30.904117Z"
          }
        ]
      }
    }
  },
  "POST /api/v1/feedback": {
    "400": {
      "contentType": "application/problem+json",
      "examples": {
        "a sentence where the screen code belongs, and an empty message": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Invalid request content.",
          "instance": "/api/v1/feedback",
          "correlationId": "8f14e45f-ea8b-4c2d-9a3e-5b7c1d0f2a96",
          "errors": [
            {
              "field": "message",
              "message": "must not be blank"
            },
            {
              "field": "screen",
              "message": "must be a lowercase screen code such as dashboard or catalog/assets"
            }
          ]
        }
      }
    }
  },
  "GET /api/v1/cash-flow-entries": {
    "200": {
      "contentType": "application/json",
      "examples": {
        "an empty catalog, or nothing matches the search": [],
        "a monthly salary, a quarterly tuition fee and a one-time USD dividend": [
          {
            "id": "5c0e2b7a-91d4-4f3b-8a6e-2d7f1c9b4e30",
            "entryType": "EXPENSE",
            "category": "EDUCATION",
            "amount": 12500000,
            "currency": "VND",
            "timing": "RECURRING",
            "recurrence": "QUARTERLY",
            "effectiveDate": "2026-09-05",
            "endDate": "2029-06-30",
            "linkedAssetId": null,
            "linkedLiabilityId": null,
            "notes": "Học phí",
            "createdAt": "2026-11-14T10:42:11.503Z",
            "updatedAt": "2026-11-14T10:42:11.503Z"
          },
          {
            "id": "e2a7c4d1-3b8f-4e6a-9c05-7d1b2f8a6c43",
            "entryType": "INCOME",
            "category": "DIVIDEND",
            "amount": 150,
            "currency": "USD",
            "timing": "ONE_TIME",
            "recurrence": null,
            "effectiveDate": "2026-09-12",
            "endDate": null,
            "linkedAssetId": "3f1c9a52-8d4b-4f0e-9c21-5b7a8e6d4f10",
            "linkedLiabilityId": null,
            "notes": null,
            "createdAt": "2026-11-14T10:40:02.117Z",
            "updatedAt": "2026-11-14T10:40:02.117Z"
          },
          {
            "id": "9b4d6f12-7e3a-4c58-b1d9-0a2e5c7f8d61",
            "entryType": "INCOME",
            "category": "SALARY",
            "amount": 45000000,
            "currency": "VND",
            "timing": "RECURRING",
            "recurrence": "MONTHLY",
            "effectiveDate": "2026-01-01",
            "endDate": null,
            "linkedAssetId": null,
            "linkedLiabilityId": null,
            "notes": "Lương tháng",
            "createdAt": "2026-11-14T10:38:45.902Z",
            "updatedAt": "2026-11-14T10:38:45.902Z"
          }
        ]
      }
    },
    "400": {
      "contentType": "application/problem+json",
      "examples": {
        "an unknown entry type and a reversed range": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Request validation failed.",
          "instance": "/api/v1/cash-flow-entries",
          "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
          "errors": [
            {
              "field": "entryType",
              "message": "must be one of INCOME, EXPENSE"
            },
            {
              "field": "effectiveTo",
              "message": "must not be before effectiveFrom"
            }
          ]
        }
      }
    }
  },
  "POST /api/v1/cash-flow-entries": {
    "400": {
      "contentType": "application/problem+json",
      "examples": {
        "category of the wrong entry type": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Request validation failed.",
          "instance": "/api/v1/cash-flow-entries",
          "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
          "errors": [
            {
              "field": "category",
              "message": "must belong to the entry type"
            }
          ]
        },
        "a one-time entry carrying a recurrence and an end date": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Request validation failed.",
          "instance": "/api/v1/cash-flow-entries",
          "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
          "errors": [
            {
              "field": "recurrence",
              "message": "must be omitted for a one-time entry"
            },
            {
              "field": "endDate",
              "message": "must be omitted for a one-time entry"
            }
          ]
        }
      }
    }
  },
  "POST /api/v1/auth/google": {
    "400": {
      "contentType": "application/problem+json",
      "examples": {
        "redirect URI not allowlisted": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Request validation failed.",
          "instance": "/api/v1/auth/google",
          "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
          "errors": [
            {
              "field": "redirectUri",
              "message": "is not an allowed redirect URI"
            }
          ]
        }
      }
    }
  },
  "GET /api/v1/assets": {
    "200": {
      "contentType": "application/json",
      "examples": {
        "an empty catalog, or nothing matches the search": [],
        "two assets, one in USD": [
          {
            "id": "3f1c9a52-8d4b-4f0e-9c21-5b7a8e6d4f10",
            "name": "Tài khoản USD",
            "category": "BANK_ACCOUNT",
            "currentValue": 20000,
            "currency": "USD",
            "valuationDate": "2026-09-12",
            "liquidity": "HIGH",
            "purchaseValue": null,
            "purchaseDate": null,
            "quantity": 20000,
            "institution": "Ngân hàng An Tín",
            "notes": "Tiền gửi dự phòng bằng USD.",
            "symbol": null,
            "costPerUnit": null,
            "currentPricePerUnit": null,
            "interestRate": null,
            "termMonths": null,
            "maturityDate": null,
            "createdAt": "2026-09-12T02:42:11.503Z",
            "updatedAt": "2026-09-12T02:42:11.503Z"
          },
          {
            "id": "a81d4f27-6c3e-4b19-8f55-0d2e7c9a3b64",
            "name": "Căn hộ Thảo Điền",
            "category": "REAL_ESTATE",
            "currentValue": 6100000000,
            "currency": "VND",
            "valuationDate": "2026-08-02",
            "liquidity": "LOW",
            "purchaseValue": 4800000000,
            "purchaseDate": "2021-11-05",
            "quantity": null,
            "institution": "Sổ hồng cá nhân",
            "notes": null,
            "symbol": null,
            "costPerUnit": null,
            "currentPricePerUnit": null,
            "interestRate": null,
            "termMonths": null,
            "maturityDate": null,
            "createdAt": "2026-08-02T01:15:03.221Z",
            "updatedAt": "2026-08-02T01:15:03.221Z"
          }
        ]
      }
    },
    "400": {
      "contentType": "application/problem+json",
      "examples": {
        "an unknown category and sort key": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Request validation failed.",
          "instance": "/api/v1/assets",
          "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
          "errors": [
            {
              "field": "category",
              "message": "must be one of CASH, BANK_ACCOUNT, TERM_DEPOSIT, LISTED_SECURITIES, BOND, INVESTMENT_FUND, REAL_ESTATE, PRIVATE_BUSINESS_EQUITY, VEHICLE_OR_VALUABLE_ASSET, COLLECTIBLE, OTHER_ASSET"
            },
            {
              "field": "sort",
              "message": "must be one of -valuationDate, valuationDate, name, -name"
            }
          ]
        }
      }
    }
  },
  "POST /api/v1/assets": {
    "201": {
      "contentType": "application/json",
      "examples": {
        "a listed holding, with the instrument fields": {
          "id": "c4e71b08-2a9d-4e63-8b17-91f0d35a7c82",
          "name": "Cổ phiếu VCB",
          "category": "LISTED_SECURITIES",
          "currentValue": 12000000,
          "currency": "VND",
          "valuationDate": "2026-11-10",
          "liquidity": "HIGH",
          "purchaseValue": null,
          "purchaseDate": "2025-04-07",
          "quantity": 500,
          "institution": "Chứng khoán An Tín",
          "notes": null,
          "symbol": "VCB",
          "costPerUnit": 21800,
          "currentPricePerUnit": 24150,
          "interestRate": null,
          "termMonths": null,
          "maturityDate": null,
          "createdAt": "2026-11-10T01:44:12.118Z",
          "updatedAt": "2026-11-10T01:44:12.118Z"
        },
        "a term deposit, with a rate and nothing else": {
          "id": "5b2a9f31-7c84-4d06-9e51-3fa8c1b7d209",
          "name": "Tiền gửi 12 tháng An Tín",
          "category": "TERM_DEPOSIT",
          "currentValue": 300000000,
          "currency": "VND",
          "valuationDate": "2026-11-10",
          "liquidity": "LOW",
          "purchaseValue": null,
          "purchaseDate": "2026-11-10",
          "quantity": null,
          "institution": "Ngân hàng An Tín",
          "notes": null,
          "symbol": null,
          "costPerUnit": null,
          "currentPricePerUnit": null,
          "interestRate": 6.25,
          "termMonths": 12,
          "maturityDate": "2027-11-10",
          "createdAt": "2026-11-10T01:44:12.118Z",
          "updatedAt": "2026-11-10T01:44:12.118Z"
        }
      }
    },
    "400": {
      "contentType": "application/problem+json",
      "examples": {
        "liquidity missing": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Request validation failed.",
          "instance": "/api/v1/assets",
          "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
          "errors": [
            {
              "field": "liquidity",
              "message": "must not be null"
            }
          ]
        },
        "instrument fields the category does not accept": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Request validation failed.",
          "instance": "/api/v1/assets",
          "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
          "errors": [
            {
              "field": "symbol",
              "message": "must not be set for this asset category"
            },
            {
              "field": "currentPricePerUnit",
              "message": "must not be set for this asset category"
            }
          ]
        },
        "purchase date after the valuation date": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Request validation failed.",
          "instance": "/api/v1/assets",
          "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
          "errors": [
            {
              "field": "purchaseDate",
              "message": "must not be later than the valuation date"
            }
          ]
        }
      }
    }
  },
  "GET /api/v1/assets/{assetId}/valuations": {
    "200": {
      "contentType": "application/json",
      "examples": {
        "a USD account with a correction in its history": [
          {
            "id": "9c4e2b7a-1d35-4f68-a0c2-7e5b3d9f1a24",
            "assetId": "3f1c9a52-8d4b-4f0e-9c21-5b7a8e6d4f10",
            "value": 20000,
            "currency": "USD",
            "effectiveDate": "2026-09-12",
            "usdToVndRate": 25100,
            "rateEffectiveDate": "2026-09-12",
            "note": null,
            "correctsValuationId": null,
            "current": true,
            "recordedAt": "2026-09-12T02:42:11.503Z"
          },
          {
            "id": "e17b5c90-2f4a-4d83-b6e1-9c0d3f7a8b52",
            "assetId": "3f1c9a52-8d4b-4f0e-9c21-5b7a8e6d4f10",
            "value": 18500,
            "currency": "USD",
            "effectiveDate": "2026-05-31",
            "usdToVndRate": 25020,
            "rateEffectiveDate": "2026-05-30",
            "note": "Điều chỉnh số dư cuối tháng sau khi đối chiếu sao kê.",
            "correctsValuationId": "6d2f8a41-3b9c-4e07-8f15-2a7c4e9b0d63",
            "current": false,
            "recordedAt": "2026-06-03T08:20:05.117Z"
          },
          {
            "id": "6d2f8a41-3b9c-4e07-8f15-2a7c4e9b0d63",
            "assetId": "3f1c9a52-8d4b-4f0e-9c21-5b7a8e6d4f10",
            "value": 18000,
            "currency": "USD",
            "effectiveDate": "2026-05-31",
            "usdToVndRate": 25020,
            "rateEffectiveDate": "2026-05-30",
            "note": "Số dư cuối tháng được nhập ban đầu.",
            "correctsValuationId": null,
            "current": false,
            "recordedAt": "2026-05-31T13:02:48.330Z"
          }
        ]
      }
    }
  },
  "POST /api/v1/assets/{assetId}/valuations": {
    "201": {
      "contentType": "application/json",
      "examples": {
        "a newer value, now current": {
          "id": "4b8e1f36-7c2d-4a95-b0e3-1d6f9a2c5e78",
          "assetId": "3f1c9a52-8d4b-4f0e-9c21-5b7a8e6d4f10",
          "value": 21250,
          "currency": "USD",
          "effectiveDate": "2026-09-14",
          "usdToVndRate": 25100,
          "rateEffectiveDate": "2026-09-12",
          "note": "Cập nhật số dư sau khi đối chiếu sao kê.",
          "correctsValuationId": null,
          "current": true,
          "recordedAt": "2026-09-14T03:11:47.902Z"
        },
        "a correction of an older record, kept as history": {
          "id": "e17b5c90-2f4a-4d83-b6e1-9c0d3f7a8b52",
          "assetId": "3f1c9a52-8d4b-4f0e-9c21-5b7a8e6d4f10",
          "value": 18500,
          "currency": "USD",
          "effectiveDate": "2026-05-31",
          "usdToVndRate": 25020,
          "rateEffectiveDate": "2026-05-30",
          "note": "Điều chỉnh số dư cuối tháng sau khi đối chiếu sao kê.",
          "correctsValuationId": "6d2f8a41-3b9c-4e07-8f15-2a7c4e9b0d63",
          "current": false,
          "recordedAt": "2026-06-03T08:20:05.117Z"
        }
      }
    },
    "400": {
      "contentType": "application/problem+json",
      "examples": {
        "rate without its date": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Request validation failed.",
          "instance": "/api/v1/assets/3f1c9a52-8d4b-4f0e-9c21-5b7a8e6d4f10/valuations",
          "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
          "errors": [
            {
              "field": "rateEffectiveDate",
              "message": "must be given together with usdToVndRate"
            }
          ]
        },
        "correction without a reason": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Request validation failed.",
          "instance": "/api/v1/assets/3f1c9a52-8d4b-4f0e-9c21-5b7a8e6d4f10/valuations",
          "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
          "errors": [
            {
              "field": "note",
              "message": "must be given when correcting a valuation"
            }
          ]
        }
      }
    }
  },
  "GET /api/v1/onboarding": {
    "200": {
      "contentType": "application/json",
      "examples": {
        "a new user": {
          "status": "IN_PROGRESS",
          "currentStep": 1,
          "steps": [
            {
              "step": 1,
              "key": "EXCHANGE_RATE",
              "done": false
            },
            {
              "step": 2,
              "key": "CASH_AND_BANK_ACCOUNTS",
              "done": false
            },
            {
              "step": 3,
              "key": "MAJOR_ASSETS",
              "done": false
            },
            {
              "step": 4,
              "key": "LIABILITIES",
              "done": false
            },
            {
              "step": 5,
              "key": "RECURRING_CASH_FLOWS",
              "done": false
            },
            {
              "step": 6,
              "key": "DASHBOARD_REVIEW",
              "done": false
            },
            {
              "step": 7,
              "key": "FIRST_GOAL",
              "done": false
            }
          ],
          "dashboardReviewedAt": null,
          "completedAt": null,
          "dismissedAt": null
        },
        "rate, bank account and apartment added, viewing step 4": {
          "status": "IN_PROGRESS",
          "currentStep": 4,
          "steps": [
            {
              "step": 1,
              "key": "EXCHANGE_RATE",
              "done": true
            },
            {
              "step": 2,
              "key": "CASH_AND_BANK_ACCOUNTS",
              "done": true
            },
            {
              "step": 3,
              "key": "MAJOR_ASSETS",
              "done": true
            },
            {
              "step": 4,
              "key": "LIABILITIES",
              "done": false
            },
            {
              "step": 5,
              "key": "RECURRING_CASH_FLOWS",
              "done": false
            },
            {
              "step": 6,
              "key": "DASHBOARD_REVIEW",
              "done": false
            },
            {
              "step": 7,
              "key": "FIRST_GOAL",
              "done": false
            }
          ],
          "dashboardReviewedAt": null,
          "completedAt": null,
          "dismissedAt": null
        }
      }
    }
  },
  "PATCH /api/v1/onboarding": {
    "400": {
      "contentType": "application/problem+json",
      "examples": {
        "step outside the checklist": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Request validation failed.",
          "instance": "/api/v1/onboarding",
          "correlationId": "3d9a61c4-0b7e-4f28-9c53-e1a84f6b2d07",
          "errors": [
            {
              "field": "currentStep",
              "message": "must be between 1 and 7"
            }
          ]
        }
      }
    }
  },
  "GET /api/v1/wealth-snapshot": {
    "200": {
      "contentType": "application/json",
      "examples": {
        "a USD account at the settings rate and a USD loan at its own rate, both 1 USD = 25,100 VND": {
          "asOfDate": "2026-11-22",
          "timeZone": "Asia/Ho_Chi_Minh",
          "currency": "VND",
          "exchangeRate": {
            "usdToVndRate": 25100,
            "effectiveDate": "2026-11-20"
          },
          "complete": true,
          "kpis": {
            "totalAssets": {
              "amountVnd": 650000000,
              "knownAmountVnd": 650000000,
              "recordCount": 2,
              "excludedRecordCount": 0
            },
            "totalLiabilities": {
              "amountVnd": 125500000,
              "knownAmountVnd": 125500000,
              "recordCount": 1,
              "excludedRecordCount": 0
            },
            "netWorth": 524500000,
            "debtToAssetRatio": 0.193077,
            "liquidAssets": {
              "amountVnd": 650000000,
              "knownAmountVnd": 650000000,
              "recordCount": 2,
              "excludedRecordCount": 0
            },
            "lastDataUpdate": "2026-11-22"
          },
          "assetsByCategory": [
            {
              "category": "BANK_ACCOUNT",
              "amountVnd": 502000000,
              "knownAmountVnd": 502000000,
              "recordCount": 1,
              "excludedRecordCount": 0
            },
            {
              "category": "CASH",
              "amountVnd": 148000000,
              "knownAmountVnd": 148000000,
              "recordCount": 1,
              "excludedRecordCount": 0
            }
          ],
          "assetsByLiquidity": [
            {
              "liquidity": "HIGH",
              "amountVnd": 650000000,
              "knownAmountVnd": 650000000,
              "recordCount": 2,
              "excludedRecordCount": 0
            }
          ],
          "largestAssets": {
            "items": [
              {
                "assetId": "4b8d2e61-7a03-4f59-8c1e-d6a9b3f0e742",
                "name": "Tài khoản USD",
                "category": "BANK_ACCOUNT",
                "liquidity": "HIGH",
                "valueVnd": 502000000,
                "valuationDate": "2026-11-15"
              },
              {
                "assetId": "e3c17a9d-0f52-4b68-a4d1-9b6e2c8f5a03",
                "name": "Tiền mặt dự phòng",
                "category": "CASH",
                "liquidity": "HIGH",
                "valueVnd": 148000000,
                "valuationDate": "2026-11-15"
              }
            ],
            "excludedRecordCount": 0
          },
          "upcomingLiabilityDues": {
            "windowDays": 30,
            "windowEnd": "2026-12-22",
            "items": []
          },
          "sourceDates": [
            {
              "sourceType": "LIABILITY",
              "sourceId": "71d5b0e8-3c29-4a6f-8e17-2f9c4d6b1a85",
              "name": "Khoản vay USD từ người thân",
              "date": "2026-11-22"
            },
            {
              "sourceType": "EXCHANGE_RATE",
              "sourceId": null,
              "name": null,
              "date": "2026-11-20"
            },
            {
              "sourceType": "ASSET",
              "sourceId": "4b8d2e61-7a03-4f59-8c1e-d6a9b3f0e742",
              "name": "Tài khoản USD",
              "date": "2026-11-15"
            },
            {
              "sourceType": "ASSET",
              "sourceId": "e3c17a9d-0f52-4b68-a4d1-9b6e2c8f5a03",
              "name": "Tiền mặt dự phòng",
              "date": "2026-11-15"
            }
          ],
          "assets": [
            {
              "id": "4b8d2e61-7a03-4f59-8c1e-d6a9b3f0e742",
              "name": "Tài khoản USD",
              "category": "BANK_ACCOUNT",
              "liquidity": "HIGH",
              "value": 20000,
              "currency": "USD",
              "valueVnd": 502000000,
              "valuationDate": "2026-11-15"
            },
            {
              "id": "e3c17a9d-0f52-4b68-a4d1-9b6e2c8f5a03",
              "name": "Tiền mặt dự phòng",
              "category": "CASH",
              "liquidity": "HIGH",
              "value": 148000000,
              "currency": "VND",
              "valueVnd": 148000000,
              "valuationDate": "2026-11-15"
            }
          ],
          "liabilities": [
            {
              "id": "71d5b0e8-3c29-4a6f-8e17-2f9c4d6b1a85",
              "name": "Khoản vay USD từ người thân",
              "category": "PERSONAL_LOAN",
              "outstandingBalance": 5000,
              "currency": "USD",
              "usdToVndRate": 25100,
              "rateEffectiveDate": "2026-11-20",
              "outstandingBalanceVnd": 125500000,
              "nextPaymentDate": null,
              "maturityDate": null,
              "recurringPaymentAmount": null,
              "recurringPaymentFrequency": null,
              "updatedOn": "2026-11-22"
            }
          ]
        },
        "the same records before a settings rate is declared; the loan still converts at its own rate": {
          "asOfDate": "2026-11-22",
          "timeZone": "Asia/Ho_Chi_Minh",
          "currency": "VND",
          "exchangeRate": null,
          "complete": false,
          "kpis": {
            "totalAssets": {
              "amountVnd": null,
              "knownAmountVnd": 148000000,
              "recordCount": 2,
              "excludedRecordCount": 1
            },
            "totalLiabilities": {
              "amountVnd": 125500000,
              "knownAmountVnd": 125500000,
              "recordCount": 1,
              "excludedRecordCount": 0
            },
            "netWorth": null,
            "debtToAssetRatio": null,
            "liquidAssets": {
              "amountVnd": null,
              "knownAmountVnd": 148000000,
              "recordCount": 2,
              "excludedRecordCount": 1
            },
            "lastDataUpdate": "2026-11-22"
          },
          "assetsByCategory": [
            {
              "category": "CASH",
              "amountVnd": 148000000,
              "knownAmountVnd": 148000000,
              "recordCount": 1,
              "excludedRecordCount": 0
            },
            {
              "category": "BANK_ACCOUNT",
              "amountVnd": null,
              "knownAmountVnd": 0,
              "recordCount": 1,
              "excludedRecordCount": 1
            }
          ],
          "assetsByLiquidity": [
            {
              "liquidity": "HIGH",
              "amountVnd": null,
              "knownAmountVnd": 148000000,
              "recordCount": 2,
              "excludedRecordCount": 1
            }
          ],
          "largestAssets": {
            "items": [
              {
                "assetId": "e3c17a9d-0f52-4b68-a4d1-9b6e2c8f5a03",
                "name": "Tiền mặt dự phòng",
                "category": "CASH",
                "liquidity": "HIGH",
                "valueVnd": 148000000,
                "valuationDate": "2026-11-15"
              }
            ],
            "excludedRecordCount": 1
          },
          "upcomingLiabilityDues": {
            "windowDays": 30,
            "windowEnd": "2026-12-22",
            "items": []
          },
          "sourceDates": [
            {
              "sourceType": "LIABILITY",
              "sourceId": "71d5b0e8-3c29-4a6f-8e17-2f9c4d6b1a85",
              "name": "Khoản vay USD từ người thân",
              "date": "2026-11-22"
            },
            {
              "sourceType": "ASSET",
              "sourceId": "4b8d2e61-7a03-4f59-8c1e-d6a9b3f0e742",
              "name": "Tài khoản USD",
              "date": "2026-11-15"
            },
            {
              "sourceType": "ASSET",
              "sourceId": "e3c17a9d-0f52-4b68-a4d1-9b6e2c8f5a03",
              "name": "Tiền mặt dự phòng",
              "date": "2026-11-15"
            }
          ],
          "assets": [
            {
              "id": "e3c17a9d-0f52-4b68-a4d1-9b6e2c8f5a03",
              "name": "Tiền mặt dự phòng",
              "category": "CASH",
              "liquidity": "HIGH",
              "value": 148000000,
              "currency": "VND",
              "valueVnd": 148000000,
              "valuationDate": "2026-11-15"
            },
            {
              "id": "4b8d2e61-7a03-4f59-8c1e-d6a9b3f0e742",
              "name": "Tài khoản USD",
              "category": "BANK_ACCOUNT",
              "liquidity": "HIGH",
              "value": 20000,
              "currency": "USD",
              "valueVnd": null,
              "valuationDate": "2026-11-15"
            }
          ],
          "liabilities": [
            {
              "id": "71d5b0e8-3c29-4a6f-8e17-2f9c4d6b1a85",
              "name": "Khoản vay USD từ người thân",
              "category": "PERSONAL_LOAN",
              "outstandingBalance": 5000,
              "currency": "USD",
              "usdToVndRate": 25100,
              "rateEffectiveDate": "2026-11-20",
              "outstandingBalanceVnd": 125500000,
              "nextPaymentDate": null,
              "maturityDate": null,
              "recurringPaymentAmount": null,
              "recurringPaymentFrequency": null,
              "updatedOn": "2026-11-22"
            }
          ]
        },
        "a user with no record yet": {
          "asOfDate": "2026-11-22",
          "timeZone": "Asia/Ho_Chi_Minh",
          "currency": "VND",
          "exchangeRate": null,
          "complete": true,
          "kpis": {
            "totalAssets": {
              "amountVnd": 0,
              "knownAmountVnd": 0,
              "recordCount": 0,
              "excludedRecordCount": 0
            },
            "totalLiabilities": {
              "amountVnd": 0,
              "knownAmountVnd": 0,
              "recordCount": 0,
              "excludedRecordCount": 0
            },
            "netWorth": 0,
            "debtToAssetRatio": null,
            "liquidAssets": {
              "amountVnd": 0,
              "knownAmountVnd": 0,
              "recordCount": 0,
              "excludedRecordCount": 0
            },
            "lastDataUpdate": null
          },
          "assetsByCategory": [],
          "assetsByLiquidity": [],
          "largestAssets": {
            "items": [],
            "excludedRecordCount": 0
          },
          "upcomingLiabilityDues": {
            "windowDays": 30,
            "windowEnd": "2026-12-22",
            "items": []
          },
          "sourceDates": [],
          "assets": [],
          "liabilities": []
        }
      }
    }
  },
  "GET /api/v1/wealth-snapshot/insights": {
    "200": {
      "contentType": "application/json",
      "examples": {
        "the design fixture: 12,002,000,000 VND of assets, a stale rate": {
          "asOfDate": "2026-11-29",
          "timeZone": "Asia/Ho_Chi_Minh",
          "complete": true,
          "thresholds": {
            "maxCategoryShare": 0.5,
            "maxDebtToAssetRatio": 0.4,
            "minLiquidShare": 0.2,
            "dueWindowDays": 30,
            "maxValuationAgeDays": 30,
            "maxExchangeRateAgeDays": 5
          },
          "insights": [
            {
              "ruleId": "CATEGORY_CONCENTRATION",
              "status": "ATTENTION",
              "observed": {
                "value": 0.624896,
                "unit": "FRACTION",
                "subject": "REAL_ESTATE",
                "numeratorVnd": 7500000000,
                "denominatorVnd": 12002000000,
                "date": null
              },
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 0.5,
                "unit": "FRACTION"
              },
              "evidence": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "9786c9b5-4620-4e60-9fed-b1ccabdea5a1",
                  "name": "Căn hộ Thảo Điền",
                  "category": "REAL_ESTATE",
                  "liquidity": "LOW",
                  "dateKind": "VALUATION_DATE",
                  "date": "2026-10-12",
                  "ageDays": 48,
                  "daysUntilDue": null,
                  "overdue": null,
                  "amount": 7500000000,
                  "currency": "VND",
                  "amountVnd": 7500000000,
                  "usdToVndRate": null
                }
              ],
              "unavailableReason": null
            },
            {
              "ruleId": "DEBT_TO_ASSET_RATIO",
              "status": "OK",
              "observed": {
                "value": 0.127645,
                "unit": "FRACTION",
                "subject": null,
                "numeratorVnd": 1532000000,
                "denominatorVnd": 12002000000,
                "date": null
              },
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 0.4,
                "unit": "FRACTION"
              },
              "evidence": [
                {
                  "sourceType": "LIABILITY",
                  "sourceId": "7c991cd2-aa75-4727-961f-1bb1b2dd5b76",
                  "name": "Khoản vay mua căn hộ",
                  "category": "BANK_LOAN",
                  "liquidity": null,
                  "dateKind": "UPDATED_ON",
                  "date": "2026-11-29",
                  "ageDays": 0,
                  "daysUntilDue": null,
                  "overdue": null,
                  "amount": 1500000000,
                  "currency": "VND",
                  "amountVnd": 1500000000,
                  "usdToVndRate": null
                },
                {
                  "sourceType": "LIABILITY",
                  "sourceId": "3774dc97-72de-4069-9cda-7f816d700964",
                  "name": "Dư nợ thẻ tín dụng",
                  "category": "CREDIT_CARD_BALANCE",
                  "liquidity": null,
                  "dateKind": "UPDATED_ON",
                  "date": "2026-11-29",
                  "ageDays": 0,
                  "daysUntilDue": null,
                  "overdue": null,
                  "amount": 32000000,
                  "currency": "VND",
                  "amountVnd": 32000000,
                  "usdToVndRate": null
                }
              ],
              "unavailableReason": null
            },
            {
              "ruleId": "LOW_LIQUIDITY_SHARE",
              "status": "ATTENTION",
              "observed": {
                "value": 0.154141,
                "unit": "FRACTION",
                "subject": null,
                "numeratorVnd": 1850000000,
                "denominatorVnd": 12002000000,
                "date": null
              },
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 0.2,
                "unit": "FRACTION"
              },
              "evidence": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "dacccd5e-d46d-45e6-a22a-99baa1e86ad2",
                  "name": "Tiền gửi kỳ hạn 12 tháng",
                  "category": "TERM_DEPOSIT",
                  "liquidity": "HIGH",
                  "dateKind": "VALUATION_DATE",
                  "date": "2026-11-23",
                  "ageDays": 6,
                  "daysUntilDue": null,
                  "overdue": null,
                  "amount": 1200000000,
                  "currency": "VND",
                  "amountVnd": 1200000000,
                  "usdToVndRate": null
                },
                {
                  "sourceType": "ASSET",
                  "sourceId": "43cf8f5a-70c0-4b97-ad39-1c40aeefb091",
                  "name": "Tài khoản thanh toán Vietcombank",
                  "category": "BANK_ACCOUNT",
                  "liquidity": "HIGH",
                  "dateKind": "VALUATION_DATE",
                  "date": "2026-11-27",
                  "ageDays": 2,
                  "daysUntilDue": null,
                  "overdue": null,
                  "amount": 650000000,
                  "currency": "VND",
                  "amountVnd": 650000000,
                  "usdToVndRate": null
                }
              ],
              "unavailableReason": null
            },
            {
              "ruleId": "UPCOMING_LIABILITY_DUE",
              "status": "ATTENTION",
              "observed": {
                "value": 12,
                "unit": "DAYS",
                "subject": null,
                "numeratorVnd": null,
                "denominatorVnd": null,
                "date": "2026-12-11"
              },
              "threshold": {
                "comparison": "AT_MOST",
                "value": 30,
                "unit": "DAYS"
              },
              "evidence": [
                {
                  "sourceType": "LIABILITY",
                  "sourceId": "7c991cd2-aa75-4727-961f-1bb1b2dd5b76",
                  "name": "Khoản vay mua căn hộ",
                  "category": "BANK_LOAN",
                  "liquidity": null,
                  "dateKind": "NEXT_PAYMENT_DATE",
                  "date": "2026-12-11",
                  "ageDays": null,
                  "daysUntilDue": 12,
                  "overdue": false,
                  "amount": 18750000,
                  "currency": "VND",
                  "amountVnd": 18750000,
                  "usdToVndRate": null
                }
              ],
              "unavailableReason": null
            },
            {
              "ruleId": "STALE_VALUATION",
              "status": "ATTENTION",
              "observed": {
                "value": 48,
                "unit": "DAYS",
                "subject": null,
                "numeratorVnd": null,
                "denominatorVnd": null,
                "date": "2026-10-12"
              },
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 30,
                "unit": "DAYS"
              },
              "evidence": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "9786c9b5-4620-4e60-9fed-b1ccabdea5a1",
                  "name": "Căn hộ Thảo Điền",
                  "category": "REAL_ESTATE",
                  "liquidity": "LOW",
                  "dateKind": "VALUATION_DATE",
                  "date": "2026-10-12",
                  "ageDays": 48,
                  "daysUntilDue": null,
                  "overdue": null,
                  "amount": 7500000000,
                  "currency": "VND",
                  "amountVnd": 7500000000,
                  "usdToVndRate": null
                }
              ],
              "unavailableReason": null
            },
            {
              "ruleId": "STALE_EXCHANGE_RATE",
              "status": "ATTENTION",
              "observed": {
                "value": 78,
                "unit": "DAYS",
                "subject": null,
                "numeratorVnd": null,
                "denominatorVnd": null,
                "date": "2026-09-12"
              },
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 5,
                "unit": "DAYS"
              },
              "evidence": [
                {
                  "sourceType": "EXCHANGE_RATE",
                  "sourceId": null,
                  "name": null,
                  "category": null,
                  "liquidity": null,
                  "dateKind": "RATE_EFFECTIVE_DATE",
                  "date": "2026-09-12",
                  "ageDays": 78,
                  "daysUntilDue": null,
                  "overdue": null,
                  "amount": null,
                  "currency": null,
                  "amountVnd": null,
                  "usdToVndRate": 25100
                },
                {
                  "sourceType": "ASSET",
                  "sourceId": "b66d990f-6909-4913-b96b-91cf528c1d54",
                  "name": "Tiền gửi USD",
                  "category": "BANK_ACCOUNT",
                  "liquidity": "MEDIUM",
                  "dateKind": "VALUATION_DATE",
                  "date": "2026-11-24",
                  "ageDays": 5,
                  "daysUntilDue": null,
                  "overdue": null,
                  "amount": 20000,
                  "currency": "USD",
                  "amountVnd": 502000000,
                  "usdToVndRate": null
                }
              ],
              "unavailableReason": null
            }
          ]
        },
        "a USD account before a settings rate is declared, and a USD loan at its own rate": {
          "asOfDate": "2026-11-29",
          "timeZone": "Asia/Ho_Chi_Minh",
          "complete": false,
          "thresholds": {
            "maxCategoryShare": 0.5,
            "maxDebtToAssetRatio": 0.4,
            "minLiquidShare": 0.2,
            "dueWindowDays": 30,
            "maxValuationAgeDays": 30,
            "maxExchangeRateAgeDays": 5
          },
          "insights": [
            {
              "ruleId": "CATEGORY_CONCENTRATION",
              "status": "UNAVAILABLE",
              "observed": null,
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 0.5,
                "unit": "FRACTION"
              },
              "evidence": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "c9252989-a2a1-47ca-9a47-5b96953ab7e1",
                  "name": "Tiền gửi USD",
                  "category": "BANK_ACCOUNT",
                  "liquidity": "HIGH",
                  "dateKind": "VALUATION_DATE",
                  "date": "2026-11-27",
                  "ageDays": 2,
                  "daysUntilDue": null,
                  "overdue": null,
                  "amount": 20000,
                  "currency": "USD",
                  "amountVnd": null,
                  "usdToVndRate": null
                }
              ],
              "unavailableReason": "MISSING_EXCHANGE_RATE"
            },
            {
              "ruleId": "DEBT_TO_ASSET_RATIO",
              "status": "UNAVAILABLE",
              "observed": null,
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 0.4,
                "unit": "FRACTION"
              },
              "evidence": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "c9252989-a2a1-47ca-9a47-5b96953ab7e1",
                  "name": "Tiền gửi USD",
                  "category": "BANK_ACCOUNT",
                  "liquidity": "HIGH",
                  "dateKind": "VALUATION_DATE",
                  "date": "2026-11-27",
                  "ageDays": 2,
                  "daysUntilDue": null,
                  "overdue": null,
                  "amount": 20000,
                  "currency": "USD",
                  "amountVnd": null,
                  "usdToVndRate": null
                }
              ],
              "unavailableReason": "MISSING_EXCHANGE_RATE"
            },
            {
              "ruleId": "LOW_LIQUIDITY_SHARE",
              "status": "UNAVAILABLE",
              "observed": null,
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 0.2,
                "unit": "FRACTION"
              },
              "evidence": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "c9252989-a2a1-47ca-9a47-5b96953ab7e1",
                  "name": "Tiền gửi USD",
                  "category": "BANK_ACCOUNT",
                  "liquidity": "HIGH",
                  "dateKind": "VALUATION_DATE",
                  "date": "2026-11-27",
                  "ageDays": 2,
                  "daysUntilDue": null,
                  "overdue": null,
                  "amount": 20000,
                  "currency": "USD",
                  "amountVnd": null,
                  "usdToVndRate": null
                }
              ],
              "unavailableReason": "MISSING_EXCHANGE_RATE"
            },
            {
              "ruleId": "UPCOMING_LIABILITY_DUE",
              "status": "UNAVAILABLE",
              "observed": null,
              "threshold": {
                "comparison": "AT_MOST",
                "value": 30,
                "unit": "DAYS"
              },
              "evidence": [],
              "unavailableReason": "NO_LIABILITIES"
            },
            {
              "ruleId": "STALE_VALUATION",
              "status": "OK",
              "observed": {
                "value": 2,
                "unit": "DAYS",
                "subject": null,
                "numeratorVnd": null,
                "denominatorVnd": null,
                "date": "2026-11-27"
              },
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 30,
                "unit": "DAYS"
              },
              "evidence": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "c9252989-a2a1-47ca-9a47-5b96953ab7e1",
                  "name": "Tiền gửi USD",
                  "category": "BANK_ACCOUNT",
                  "liquidity": "HIGH",
                  "dateKind": "VALUATION_DATE",
                  "date": "2026-11-27",
                  "ageDays": 2,
                  "daysUntilDue": null,
                  "overdue": null,
                  "amount": 20000,
                  "currency": "USD",
                  "amountVnd": null,
                  "usdToVndRate": null
                }
              ],
              "unavailableReason": null
            },
            {
              "ruleId": "STALE_EXCHANGE_RATE",
              "status": "UNAVAILABLE",
              "observed": null,
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 5,
                "unit": "DAYS"
              },
              "evidence": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "c9252989-a2a1-47ca-9a47-5b96953ab7e1",
                  "name": "Tiền gửi USD",
                  "category": "BANK_ACCOUNT",
                  "liquidity": "HIGH",
                  "dateKind": "VALUATION_DATE",
                  "date": "2026-11-27",
                  "ageDays": 2,
                  "daysUntilDue": null,
                  "overdue": null,
                  "amount": 20000,
                  "currency": "USD",
                  "amountVnd": null,
                  "usdToVndRate": null
                }
              ],
              "unavailableReason": "MISSING_EXCHANGE_RATE"
            }
          ]
        },
        "a user with no record yet": {
          "asOfDate": "2026-11-29",
          "timeZone": "Asia/Ho_Chi_Minh",
          "complete": true,
          "thresholds": {
            "maxCategoryShare": 0.5,
            "maxDebtToAssetRatio": 0.4,
            "minLiquidShare": 0.2,
            "dueWindowDays": 30,
            "maxValuationAgeDays": 30,
            "maxExchangeRateAgeDays": 5
          },
          "insights": [
            {
              "ruleId": "CATEGORY_CONCENTRATION",
              "status": "UNAVAILABLE",
              "observed": null,
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 0.5,
                "unit": "FRACTION"
              },
              "evidence": [],
              "unavailableReason": "NO_ASSETS"
            },
            {
              "ruleId": "DEBT_TO_ASSET_RATIO",
              "status": "UNAVAILABLE",
              "observed": null,
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 0.4,
                "unit": "FRACTION"
              },
              "evidence": [],
              "unavailableReason": "NO_ASSETS"
            },
            {
              "ruleId": "LOW_LIQUIDITY_SHARE",
              "status": "UNAVAILABLE",
              "observed": null,
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 0.2,
                "unit": "FRACTION"
              },
              "evidence": [],
              "unavailableReason": "NO_ASSETS"
            },
            {
              "ruleId": "UPCOMING_LIABILITY_DUE",
              "status": "UNAVAILABLE",
              "observed": null,
              "threshold": {
                "comparison": "AT_MOST",
                "value": 30,
                "unit": "DAYS"
              },
              "evidence": [],
              "unavailableReason": "NO_LIABILITIES"
            },
            {
              "ruleId": "STALE_VALUATION",
              "status": "UNAVAILABLE",
              "observed": null,
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 30,
                "unit": "DAYS"
              },
              "evidence": [],
              "unavailableReason": "NO_ASSETS"
            },
            {
              "ruleId": "STALE_EXCHANGE_RATE",
              "status": "UNAVAILABLE",
              "observed": null,
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 5,
                "unit": "DAYS"
              },
              "evidence": [],
              "unavailableReason": "MISSING_EXCHANGE_RATE"
            }
          ]
        }
      }
    }
  },
  "GET /api/v1/meta": {
    "200": {
      "contentType": "application/json",
      "examples": {
        "current build": {
          "application": "rikkaus-wealth-api",
          "apiVersion": "v1",
          "buildVersion": "0.0.1-SNAPSHOT",
          "serverTime": "2026-09-27T07:42:00Z"
        }
      }
    }
  },
  "GET /api/v1/liabilities/{liabilityId}/deletion-impact": {
    "200": {
      "contentType": "application/json",
      "examples": {
        "Mortgage with its monthly instalment linked": {
          "recordType": "LIABILITY",
          "recordId": "9d1e7c42-5b6a-4f3e-8d2c-1b0a9f8e7d6c",
          "confirmationRequired": true,
          "linkedEffects": [
            {
              "recordType": "CASH_FLOW_ENTRY",
              "effect": "UNLINKED",
              "field": "linkedLiabilityId",
              "count": 1,
              "records": [
                {
                  "id": "5e7a9c1b-3d4f-4a6b-8c0d-2e4f6a8b0c1d",
                  "label": "Trả góp vay mua nhà Vietcombank",
                  "category": "DEBT_PRINCIPAL_PAYMENT"
                }
              ]
            }
          ],
          "derivedEffects": []
        }
      }
    }
  },
  "GET /api/v1/goal-projections": {
    "200": {
      "contentType": "application/json",
      "examples": {
        "no goals yet": [],
        "one goal whose target date has passed": [
          {
            "goalId": "c3e8a1f5-7b24-4d96-8e0a-1f5c9b3d6e27",
            "goalName": "Đổi xe gia đình",
            "currency": "VND",
            "asOfDate": "2026-11-22",
            "timeline": "EXPIRED",
            "targetReached": false,
            "completionPercent": 77.5,
            "remainingAmount": 180000000,
            "remainingMonths": 0,
            "daysPastTargetDate": 22,
            "requiredMonthlyContribution": null,
            "contributionCoveragePercent": null,
            "status": null,
            "projectedAtTargetDate": null,
            "calculation": null,
            "unavailableReasons": [
              "TARGET_DATE_PASSED"
            ],
            "assumptions": [
              {
                "key": "TARGET_AMOUNT",
                "source": "USER_ENTERED",
                "value": "800000000.00"
              },
              {
                "key": "CURRENT_ALLOCATED_AMOUNT",
                "source": "USER_ENTERED",
                "value": "620000000.00"
              },
              {
                "key": "TARGET_DATE",
                "source": "USER_ENTERED",
                "value": "2026-10-31"
              },
              {
                "key": "PLANNED_MONTHLY_CONTRIBUTION",
                "source": "USER_ENTERED",
                "value": "0.00"
              },
              {
                "key": "EXPECTED_ANNUAL_RETURN_PERCENT",
                "source": "USER_ENTERED",
                "value": "4.00"
              },
              {
                "key": "AS_OF_DATE",
                "source": "SYSTEM",
                "value": "2026-11-22"
              },
              {
                "key": "TIME_ZONE",
                "source": "SYSTEM",
                "value": "Asia/Ho_Chi_Minh"
              },
              {
                "key": "FIRST_CONTRIBUTION_MONTH",
                "source": "SYSTEM",
                "value": null
              },
              {
                "key": "COMPOUNDING",
                "source": "SYSTEM",
                "value": "MONTHLY"
              },
              {
                "key": "CONTRIBUTION_TIMING",
                "source": "SYSTEM",
                "value": "END_OF_MONTH"
              },
              {
                "key": "REQUIRED_CONTRIBUTION_ROUNDING",
                "source": "SYSTEM",
                "value": "UP_TO_1000_VND"
              },
              {
                "key": "ON_TRACK_MIN_COVERAGE_PERCENT",
                "source": "SYSTEM",
                "value": "100"
              },
              {
                "key": "AT_RISK_MIN_COVERAGE_PERCENT",
                "source": "SYSTEM",
                "value": "80"
              },
              {
                "key": "INFLATION",
                "source": "NOT_MODELLED",
                "value": null
              },
              {
                "key": "TAXES_AND_FEES",
                "source": "NOT_MODELLED",
                "value": null
              },
              {
                "key": "RETURN_VARIABILITY",
                "source": "NOT_MODELLED",
                "value": null
              },
              {
                "key": "CASH_FLOW_LINK",
                "source": "NOT_MODELLED",
                "value": null
              }
            ],
            "method": {
              "name": "FUTURE_VALUE_MONTHLY_COMPOUNDING",
              "remainingMonths": "n = calendar months from the month after asOfDate through the month of targetDate, both included; contributions arrive at the end of each month. A target date before asOfDate is EXPIRED; a target date later this month leaves n = 0 and is DUE_THIS_MONTH.",
              "monthlyRate": "r = expectedAnnualReturnPercent / 100 / 12, compounded monthly; g = (1 + r)^n.",
              "projectedAmount": "fromAllocated = currentAllocatedAmount × g; fromContributions = plannedMonthlyContribution × (g − 1) / r, or plannedMonthlyContribution × n when r = 0; total = fromAllocated + fromContributions; gapToTarget = total − targetAmount.",
              "requiredMonthlyContribution": "(targetAmount − currentAllocatedAmount × g) × r / (g − 1), or (targetAmount − currentAllocatedAmount) / n when r = 0; 0 when the goal is already funded or the allocated amount alone reaches the target; otherwise rounded up to the next 1,000 VND.",
              "status": "contributionCoveragePercent = plannedMonthlyContribution / requiredMonthlyContribution × 100 (100 when nothing is required). ON_TRACK at or above 100, AT_RISK at or above 80, BEHIND below; these are system reference thresholds, compared before the percentage is rounded.",
              "rounding": "Intermediate values carry 34 significant digits. Each part of the projected amount is rounded to whole VND by keeping its integer part and dropping the fraction before they are added, so the parts add up to the total. Percentages are rounded down to 2 decimals."
            },
            "disclaimer": "The expected annual return is the user's own assumption, not a guaranteed, promised or predicted return. Projected amounts illustrate what the entered figures would produce if that return were earned every month; actual results will differ."
          }
        ]
      }
    }
  },
  "GET /api/v1/goal-projections/{goalId}": {
    "200": {
      "contentType": "application/json",
      "examples": {
        "an active goal on track": {
          "goalId": "9d4b1f68-2c7e-4a35-b8f0-6e1a5d3c7b92",
          "goalName": "Mua nhà cho con",
          "currency": "VND",
          "asOfDate": "2026-11-22",
          "timeline": "ACTIVE",
          "targetReached": false,
          "completionPercent": 40,
          "remainingAmount": 1800000000,
          "remainingMonths": 57,
          "daysPastTargetDate": null,
          "requiredMonthlyContribution": 21371000,
          "contributionCoveragePercent": 116.98,
          "status": "ON_TRACK",
          "projectedAtTargetDate": {
            "fromAllocated": 1594581665,
            "fromContributions": 1644090271,
            "total": 3238671936,
            "gapToTarget": 238671936
          },
          "calculation": {
            "monthlyRatePercent": 0.5,
            "growthFactor": 1.3288180543
          },
          "unavailableReasons": [],
          "assumptions": [
            {
              "key": "TARGET_AMOUNT",
              "source": "USER_ENTERED",
              "value": "3000000000.00"
            },
            {
              "key": "CURRENT_ALLOCATED_AMOUNT",
              "source": "USER_ENTERED",
              "value": "1200000000.00"
            },
            {
              "key": "TARGET_DATE",
              "source": "USER_ENTERED",
              "value": "2031-08-31"
            },
            {
              "key": "PLANNED_MONTHLY_CONTRIBUTION",
              "source": "USER_ENTERED",
              "value": "25000000.00"
            },
            {
              "key": "EXPECTED_ANNUAL_RETURN_PERCENT",
              "source": "USER_ENTERED",
              "value": "6.00"
            },
            {
              "key": "AS_OF_DATE",
              "source": "SYSTEM",
              "value": "2026-11-22"
            },
            {
              "key": "TIME_ZONE",
              "source": "SYSTEM",
              "value": "Asia/Ho_Chi_Minh"
            },
            {
              "key": "FIRST_CONTRIBUTION_MONTH",
              "source": "SYSTEM",
              "value": "2026-12"
            },
            {
              "key": "COMPOUNDING",
              "source": "SYSTEM",
              "value": "MONTHLY"
            },
            {
              "key": "CONTRIBUTION_TIMING",
              "source": "SYSTEM",
              "value": "END_OF_MONTH"
            },
            {
              "key": "REQUIRED_CONTRIBUTION_ROUNDING",
              "source": "SYSTEM",
              "value": "UP_TO_1000_VND"
            },
            {
              "key": "ON_TRACK_MIN_COVERAGE_PERCENT",
              "source": "SYSTEM",
              "value": "100"
            },
            {
              "key": "AT_RISK_MIN_COVERAGE_PERCENT",
              "source": "SYSTEM",
              "value": "80"
            },
            {
              "key": "INFLATION",
              "source": "NOT_MODELLED",
              "value": null
            },
            {
              "key": "TAXES_AND_FEES",
              "source": "NOT_MODELLED",
              "value": null
            },
            {
              "key": "RETURN_VARIABILITY",
              "source": "NOT_MODELLED",
              "value": null
            },
            {
              "key": "CASH_FLOW_LINK",
              "source": "NOT_MODELLED",
              "value": null
            }
          ],
          "method": {
            "name": "FUTURE_VALUE_MONTHLY_COMPOUNDING",
            "remainingMonths": "n = calendar months from the month after asOfDate through the month of targetDate, both included; contributions arrive at the end of each month. A target date before asOfDate is EXPIRED; a target date later this month leaves n = 0 and is DUE_THIS_MONTH.",
            "monthlyRate": "r = expectedAnnualReturnPercent / 100 / 12, compounded monthly; g = (1 + r)^n.",
            "projectedAmount": "fromAllocated = currentAllocatedAmount × g; fromContributions = plannedMonthlyContribution × (g − 1) / r, or plannedMonthlyContribution × n when r = 0; total = fromAllocated + fromContributions; gapToTarget = total − targetAmount.",
            "requiredMonthlyContribution": "(targetAmount − currentAllocatedAmount × g) × r / (g − 1), or (targetAmount − currentAllocatedAmount) / n when r = 0; 0 when the goal is already funded or the allocated amount alone reaches the target; otherwise rounded up to the next 1,000 VND.",
            "status": "contributionCoveragePercent = plannedMonthlyContribution / requiredMonthlyContribution × 100 (100 when nothing is required). ON_TRACK at or above 100, AT_RISK at or above 80, BEHIND below; these are system reference thresholds, compared before the percentage is rounded.",
            "rounding": "Intermediate values carry 34 significant digits. Each part of the projected amount is rounded to whole VND by keeping its integer part and dropping the fraction before they are added, so the parts add up to the total. Percentages are rounded down to 2 decimals."
          },
          "disclaimer": "The expected annual return is the user's own assumption, not a guaranteed, promised or predicted return. Projected amounts illustrate what the entered figures would produce if that return were earned every month; actual results will differ."
        },
        "no planned monthly contribution": {
          "goalId": "4a7c2e91-5d08-4f3b-9c61-b2e8d0a5f714",
          "goalName": "Quỹ học tiếp cho bản thân",
          "currency": "VND",
          "asOfDate": "2026-11-22",
          "timeline": "ACTIVE",
          "targetReached": false,
          "completionPercent": 10,
          "remainingAmount": 360000000,
          "remainingMonths": 37,
          "daysPastTargetDate": null,
          "requiredMonthlyContribution": 9025000,
          "contributionCoveragePercent": null,
          "status": null,
          "projectedAtTargetDate": null,
          "calculation": {
            "monthlyRatePercent": 0.333333,
            "growthFactor": 1.1310294474
          },
          "unavailableReasons": [
            "PLANNED_MONTHLY_CONTRIBUTION_MISSING"
          ],
          "assumptions": [
            {
              "key": "TARGET_AMOUNT",
              "source": "USER_ENTERED",
              "value": "400000000.00"
            },
            {
              "key": "CURRENT_ALLOCATED_AMOUNT",
              "source": "USER_ENTERED",
              "value": "40000000.00"
            },
            {
              "key": "TARGET_DATE",
              "source": "USER_ENTERED",
              "value": "2029-12-31"
            },
            {
              "key": "PLANNED_MONTHLY_CONTRIBUTION",
              "source": "USER_ENTERED",
              "value": null
            },
            {
              "key": "EXPECTED_ANNUAL_RETURN_PERCENT",
              "source": "USER_ENTERED",
              "value": "4.00"
            },
            {
              "key": "AS_OF_DATE",
              "source": "SYSTEM",
              "value": "2026-11-22"
            },
            {
              "key": "TIME_ZONE",
              "source": "SYSTEM",
              "value": "Asia/Ho_Chi_Minh"
            },
            {
              "key": "FIRST_CONTRIBUTION_MONTH",
              "source": "SYSTEM",
              "value": "2026-12"
            },
            {
              "key": "COMPOUNDING",
              "source": "SYSTEM",
              "value": "MONTHLY"
            },
            {
              "key": "CONTRIBUTION_TIMING",
              "source": "SYSTEM",
              "value": "END_OF_MONTH"
            },
            {
              "key": "REQUIRED_CONTRIBUTION_ROUNDING",
              "source": "SYSTEM",
              "value": "UP_TO_1000_VND"
            },
            {
              "key": "ON_TRACK_MIN_COVERAGE_PERCENT",
              "source": "SYSTEM",
              "value": "100"
            },
            {
              "key": "AT_RISK_MIN_COVERAGE_PERCENT",
              "source": "SYSTEM",
              "value": "80"
            },
            {
              "key": "INFLATION",
              "source": "NOT_MODELLED",
              "value": null
            },
            {
              "key": "TAXES_AND_FEES",
              "source": "NOT_MODELLED",
              "value": null
            },
            {
              "key": "RETURN_VARIABILITY",
              "source": "NOT_MODELLED",
              "value": null
            },
            {
              "key": "CASH_FLOW_LINK",
              "source": "NOT_MODELLED",
              "value": null
            }
          ],
          "method": {
            "name": "FUTURE_VALUE_MONTHLY_COMPOUNDING",
            "remainingMonths": "n = calendar months from the month after asOfDate through the month of targetDate, both included; contributions arrive at the end of each month. A target date before asOfDate is EXPIRED; a target date later this month leaves n = 0 and is DUE_THIS_MONTH.",
            "monthlyRate": "r = expectedAnnualReturnPercent / 100 / 12, compounded monthly; g = (1 + r)^n.",
            "projectedAmount": "fromAllocated = currentAllocatedAmount × g; fromContributions = plannedMonthlyContribution × (g − 1) / r, or plannedMonthlyContribution × n when r = 0; total = fromAllocated + fromContributions; gapToTarget = total − targetAmount.",
            "requiredMonthlyContribution": "(targetAmount − currentAllocatedAmount × g) × r / (g − 1), or (targetAmount − currentAllocatedAmount) / n when r = 0; 0 when the goal is already funded or the allocated amount alone reaches the target; otherwise rounded up to the next 1,000 VND.",
            "status": "contributionCoveragePercent = plannedMonthlyContribution / requiredMonthlyContribution × 100 (100 when nothing is required). ON_TRACK at or above 100, AT_RISK at or above 80, BEHIND below; these are system reference thresholds, compared before the percentage is rounded.",
            "rounding": "Intermediate values carry 34 significant digits. Each part of the projected amount is rounded to whole VND by keeping its integer part and dropping the fraction before they are added, so the parts add up to the total. Percentages are rounded down to 2 decimals."
          },
          "disclaimer": "The expected annual return is the user's own assumption, not a guaranteed, promised or predicted return. Projected amounts illustrate what the entered figures would produce if that return were earned every month; actual results will differ."
        }
      }
    },
    "404": {
      "contentType": "application/problem+json",
      "examples": {
        "absent or another user's": {
          "type": "urn:rikkaus:problem:not-found",
          "title": "Resource not found",
          "status": 404,
          "detail": "Resource not found.",
          "instance": "/api/v1/goal-projections/9d4b1f68-2c7e-4a35-b8f0-6e1a5d3c7b92",
          "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83"
        }
      }
    }
  },
  "GET /api/v1/financial-health": {
    "200": {
      "contentType": "application/json",
      "examples": {
        "the design #81 baseline: one rule fires, income concentration": {
          "assumptions": {
            "asOfDate": "2026-11-27",
            "timeZone": "Asia/Ho_Chi_Minh",
            "month": "2026-11",
            "monthFrom": "2026-11-01",
            "monthTo": "2026-11-30",
            "forecastHorizon": {
              "from": "2026-12-01",
              "to": "2027-02-28"
            },
            "obligationWindow": {
              "from": "2026-11-27",
              "to": "2026-12-27"
            },
            "liquidAssetCategories": [
              "CASH",
              "BANK_ACCOUNT",
              "TERM_DEPOSIT"
            ],
            "cashAccountCategories": [
              "CASH",
              "BANK_ACCOUNT"
            ],
            "essentialCategories": [
              "LIVING_COSTS",
              "HOUSING",
              "HEALTHCARE",
              "INSURANCE",
              "TAX_AND_FEES",
              "DEBT_PRINCIPAL_PAYMENT",
              "INTEREST_PAYMENT"
            ],
            "debtPaymentCategories": [
              "DEBT_PRINCIPAL_PAYMENT",
              "INTEREST_PAYMENT"
            ],
            "exchangeRate": {
              "usdToVndRate": 25100,
              "effectiveDate": "2026-09-12"
            }
          },
          "thresholds": {
            "reserveOkMinMonths": 6,
            "minReserveMonths": 3,
            "debtBurdenOkMax": 0.25,
            "maxDebtPaymentBurden": 0.35,
            "passiveIncomeHighMin": 0.5,
            "passiveIncomeMediumMin": 0.2,
            "essentialShareOkMax": 0.7,
            "essentialShareWatchMax": 0.8,
            "dueWindowDays": 30,
            "maxIncomeSourceShare": 0.6
          },
          "indicators": [
            {
              "indicatorId": "EMERGENCY_RESERVE_MONTHS",
              "availability": "COMPLETE",
              "value": 30,
              "unit": "MONTHS",
              "band": "OK",
              "bandNotDeterminedReason": null,
              "unavailableReason": null,
              "partialReason": null,
              "calculation": {
                "formula": "LIQUID_ASSETS_OVER_MONTHLY_RECURRING_ESSENTIAL_EXPENSE",
                "numeratorVnd": 1850000000,
                "denominatorVnd": 61600000,
                "referenceVnd": null,
                "observedOn": null,
                "sources": [
                  {
                    "sourceType": "ASSET",
                    "sourceId": "cd3957a8-4df9-424f-815a-93d781e85d54",
                    "category": "BANK_ACCOUNT",
                    "role": "NUMERATOR",
                    "date": "2026-11-24",
                    "amount": 20000,
                    "currency": "USD",
                    "amountVnd": 502000000,
                    "cadence": null,
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "ASSET",
                    "sourceId": "8debc358-2f2f-425f-a48f-bf92eca0e1bd",
                    "category": "CASH",
                    "role": "NUMERATOR",
                    "date": "2026-11-25",
                    "amount": 148000000,
                    "currency": "VND",
                    "amountVnd": 148000000,
                    "cadence": null,
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "ASSET",
                    "sourceId": "1c9fa9d3-efc3-47fc-a52d-f88aaae8dd90",
                    "category": "TERM_DEPOSIT",
                    "role": "NUMERATOR",
                    "date": "2026-11-21",
                    "amount": 1200000000,
                    "currency": "VND",
                    "amountVnd": 1200000000,
                    "cadence": null,
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "66567388-95b4-404a-98e7-e2d64b55cdd2",
                    "category": "HOUSING",
                    "role": "DENOMINATOR",
                    "date": "2026-01-20",
                    "amount": 18750000,
                    "currency": "VND",
                    "amountVnd": 18750000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": 18750000
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "8e6f74c9-33c4-47d4-862c-a2f4fb4ecf0e",
                    "category": "INSURANCE",
                    "role": "DENOMINATOR",
                    "date": "2025-11-16",
                    "amount": 5400000,
                    "currency": "VND",
                    "amountVnd": 5400000,
                    "cadence": "YEARLY",
                    "monthlyEquivalentVnd": 450000
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "9a45d13b-bc47-499c-aad5-b673f7f4c3dc",
                    "category": "INTEREST_PAYMENT",
                    "role": "DENOMINATOR",
                    "date": "2026-01-20",
                    "amount": 6250000,
                    "currency": "VND",
                    "amountVnd": 6250000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": 6250000
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "9d2153bc-16e5-4aa0-9b8a-92d36aaf4b2c",
                    "category": "DEBT_PRINCIPAL_PAYMENT",
                    "role": "DENOMINATOR",
                    "date": "2026-01-20",
                    "amount": 10000000,
                    "currency": "VND",
                    "amountVnd": 10000000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": 10000000
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "c23ede47-04d1-46a2-a648-ebffb41d7b77",
                    "category": "LIVING_COSTS",
                    "role": "DENOMINATOR",
                    "date": "2026-01-03",
                    "amount": 23400000,
                    "currency": "VND",
                    "amountVnd": 23400000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": 23400000
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "f28b8730-a455-46a7-8a29-0a85c59e74aa",
                    "category": "TAX_AND_FEES",
                    "role": "DENOMINATOR",
                    "date": "2026-11-22",
                    "amount": 8250000,
                    "currency": "VND",
                    "amountVnd": 8250000,
                    "cadence": "QUARTERLY",
                    "monthlyEquivalentVnd": 2750000
                  }
                ]
              }
            },
            {
              "indicatorId": "DEBT_PAYMENT_BURDEN",
              "availability": "COMPLETE",
              "value": 0.090278,
              "unit": "FRACTION",
              "band": "OK",
              "bandNotDeterminedReason": null,
              "unavailableReason": null,
              "partialReason": null,
              "calculation": {
                "formula": "DEBT_PAYMENTS_OVER_INCOME",
                "numeratorVnd": 16250000,
                "denominatorVnd": 180000000,
                "referenceVnd": null,
                "observedOn": null,
                "sources": [
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "9a45d13b-bc47-499c-aad5-b673f7f4c3dc",
                    "category": "INTEREST_PAYMENT",
                    "role": "NUMERATOR",
                    "date": "2026-11-20",
                    "amount": 6250000,
                    "currency": "VND",
                    "amountVnd": 6250000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "9d2153bc-16e5-4aa0-9b8a-92d36aaf4b2c",
                    "category": "DEBT_PRINCIPAL_PAYMENT",
                    "role": "NUMERATOR",
                    "date": "2026-11-20",
                    "amount": 10000000,
                    "currency": "VND",
                    "amountVnd": 10000000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "75d689de-b37c-4638-89ce-6117341d366b",
                    "category": "SALARY",
                    "role": "DENOMINATOR",
                    "date": "2026-11-05",
                    "amount": 132000000,
                    "currency": "VND",
                    "amountVnd": 132000000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "0b9c97d9-2d94-4ff2-ab59-71e305e28b20",
                    "category": "RENTAL_INCOME",
                    "role": "DENOMINATOR",
                    "date": "2026-11-10",
                    "amount": 14800000,
                    "currency": "VND",
                    "amountVnd": 14800000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "ede5fdb9-646c-4200-9c7f-32ef9b952198",
                    "category": "BUSINESS_INCOME",
                    "role": "DENOMINATOR",
                    "date": "2026-11-12",
                    "amount": 26200000,
                    "currency": "VND",
                    "amountVnd": 26200000,
                    "cadence": null,
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "6374e3a7-1caa-421b-a51c-9849540b0aa6",
                    "category": "DIVIDEND",
                    "role": "DENOMINATOR",
                    "date": "2026-11-15",
                    "amount": 150,
                    "currency": "USD",
                    "amountVnd": 3765000,
                    "cadence": "QUARTERLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "cc5a0a53-59f4-4ac2-bd3f-ce62da9f038a",
                    "category": "OTHER_INCOME",
                    "role": "DENOMINATOR",
                    "date": "2026-11-18",
                    "amount": 235000,
                    "currency": "VND",
                    "amountVnd": 235000,
                    "cadence": null,
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "36ebaf64-5e12-44ff-859f-40a06af95974",
                    "category": "BOND_OR_FUND_INCOME",
                    "role": "DENOMINATOR",
                    "date": "2026-11-20",
                    "amount": 1500000,
                    "currency": "VND",
                    "amountVnd": 1500000,
                    "cadence": "QUARTERLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "be494051-c2f7-4803-a9d1-932a14940145",
                    "category": "DEPOSIT_INTEREST",
                    "role": "DENOMINATOR",
                    "date": "2026-11-25",
                    "amount": 1500000,
                    "currency": "VND",
                    "amountVnd": 1500000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": null
                  }
                ]
              }
            },
            {
              "indicatorId": "FORECAST_MINIMUM_CASH_BALANCE",
              "availability": "COMPLETE",
              "value": 626600000,
              "unit": "VND",
              "band": "OK",
              "bandNotDeterminedReason": null,
              "unavailableReason": null,
              "partialReason": null,
              "calculation": {
                "formula": "LOWEST_PROJECTED_CASH_BALANCE",
                "numeratorVnd": null,
                "denominatorVnd": null,
                "referenceVnd": 61600000,
                "observedOn": "2026-12-03",
                "sources": [
                  {
                    "sourceType": "ASSET",
                    "sourceId": "8debc358-2f2f-425f-a48f-bf92eca0e1bd",
                    "category": "CASH",
                    "role": "OPENING_BALANCE",
                    "date": "2026-11-25",
                    "amount": 148000000,
                    "currency": "VND",
                    "amountVnd": 148000000,
                    "cadence": null,
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "ASSET",
                    "sourceId": "cd3957a8-4df9-424f-815a-93d781e85d54",
                    "category": "BANK_ACCOUNT",
                    "role": "OPENING_BALANCE",
                    "date": "2026-11-24",
                    "amount": 20000,
                    "currency": "USD",
                    "amountVnd": 502000000,
                    "cadence": null,
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "c23ede47-04d1-46a2-a648-ebffb41d7b77",
                    "category": "LIVING_COSTS",
                    "role": "PROJECTED_EXPENSE",
                    "date": "2026-12-03",
                    "amount": 23400000,
                    "currency": "VND",
                    "amountVnd": 23400000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": null
                  }
                ]
              }
            },
            {
              "indicatorId": "PASSIVE_INCOME_SHARE",
              "availability": "COMPLETE",
              "value": 0.119806,
              "unit": "FRACTION",
              "band": "LOW",
              "bandNotDeterminedReason": null,
              "unavailableReason": null,
              "partialReason": null,
              "calculation": {
                "formula": "ASSET_LINKED_INCOME_OVER_INCOME",
                "numeratorVnd": 21565000,
                "denominatorVnd": 180000000,
                "referenceVnd": null,
                "observedOn": null,
                "sources": [
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "75d689de-b37c-4638-89ce-6117341d366b",
                    "category": "SALARY",
                    "role": "SHARE_REST",
                    "date": "2026-11-05",
                    "amount": 132000000,
                    "currency": "VND",
                    "amountVnd": 132000000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "0b9c97d9-2d94-4ff2-ab59-71e305e28b20",
                    "category": "RENTAL_INCOME",
                    "role": "SHARE_PART",
                    "date": "2026-11-10",
                    "amount": 14800000,
                    "currency": "VND",
                    "amountVnd": 14800000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "ede5fdb9-646c-4200-9c7f-32ef9b952198",
                    "category": "BUSINESS_INCOME",
                    "role": "SHARE_REST",
                    "date": "2026-11-12",
                    "amount": 26200000,
                    "currency": "VND",
                    "amountVnd": 26200000,
                    "cadence": null,
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "6374e3a7-1caa-421b-a51c-9849540b0aa6",
                    "category": "DIVIDEND",
                    "role": "SHARE_PART",
                    "date": "2026-11-15",
                    "amount": 150,
                    "currency": "USD",
                    "amountVnd": 3765000,
                    "cadence": "QUARTERLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "cc5a0a53-59f4-4ac2-bd3f-ce62da9f038a",
                    "category": "OTHER_INCOME",
                    "role": "SHARE_REST",
                    "date": "2026-11-18",
                    "amount": 235000,
                    "currency": "VND",
                    "amountVnd": 235000,
                    "cadence": null,
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "36ebaf64-5e12-44ff-859f-40a06af95974",
                    "category": "BOND_OR_FUND_INCOME",
                    "role": "SHARE_PART",
                    "date": "2026-11-20",
                    "amount": 1500000,
                    "currency": "VND",
                    "amountVnd": 1500000,
                    "cadence": "QUARTERLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "be494051-c2f7-4803-a9d1-932a14940145",
                    "category": "DEPOSIT_INTEREST",
                    "role": "SHARE_PART",
                    "date": "2026-11-25",
                    "amount": 1500000,
                    "currency": "VND",
                    "amountVnd": 1500000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": null
                  }
                ]
              }
            },
            {
              "indicatorId": "ESSENTIAL_EXPENSE_SHARE",
              "availability": "COMPLETE",
              "value": 0.833696,
              "unit": "FRACTION",
              "band": "ATTENTION",
              "bandNotDeterminedReason": null,
              "unavailableReason": null,
              "partialReason": null,
              "calculation": {
                "formula": "ESSENTIAL_EXPENSE_OVER_EXPENSE",
                "numeratorVnd": 76700000,
                "denominatorVnd": 92000000,
                "referenceVnd": null,
                "observedOn": null,
                "sources": [
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "c23ede47-04d1-46a2-a648-ebffb41d7b77",
                    "category": "LIVING_COSTS",
                    "role": "SHARE_PART",
                    "date": "2026-11-03",
                    "amount": 23400000,
                    "currency": "VND",
                    "amountVnd": 23400000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "e96d4d74-aa20-445a-8159-c9a79b7ff349",
                    "category": "EDUCATION",
                    "role": "SHARE_REST",
                    "date": "2026-11-08",
                    "amount": 12800000,
                    "currency": "VND",
                    "amountVnd": 12800000,
                    "cadence": null,
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "0e6907b4-0ac1-4000-873f-0e0eb4de448f",
                    "category": "HEALTHCARE",
                    "role": "SHARE_PART",
                    "date": "2026-11-14",
                    "amount": 4650000,
                    "currency": "VND",
                    "amountVnd": 4650000,
                    "cadence": null,
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "8e6f74c9-33c4-47d4-862c-a2f4fb4ecf0e",
                    "category": "INSURANCE",
                    "role": "SHARE_PART",
                    "date": "2026-11-16",
                    "amount": 5400000,
                    "currency": "VND",
                    "amountVnd": 5400000,
                    "cadence": "YEARLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "66567388-95b4-404a-98e7-e2d64b55cdd2",
                    "category": "HOUSING",
                    "role": "SHARE_PART",
                    "date": "2026-11-20",
                    "amount": 18750000,
                    "currency": "VND",
                    "amountVnd": 18750000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "9a45d13b-bc47-499c-aad5-b673f7f4c3dc",
                    "category": "INTEREST_PAYMENT",
                    "role": "SHARE_PART",
                    "date": "2026-11-20",
                    "amount": 6250000,
                    "currency": "VND",
                    "amountVnd": 6250000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "9d2153bc-16e5-4aa0-9b8a-92d36aaf4b2c",
                    "category": "DEBT_PRINCIPAL_PAYMENT",
                    "role": "SHARE_PART",
                    "date": "2026-11-20",
                    "amount": 10000000,
                    "currency": "VND",
                    "amountVnd": 10000000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "f28b8730-a455-46a7-8a29-0a85c59e74aa",
                    "category": "TAX_AND_FEES",
                    "role": "SHARE_PART",
                    "date": "2026-11-22",
                    "amount": 8250000,
                    "currency": "VND",
                    "amountVnd": 8250000,
                    "cadence": "QUARTERLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "76a0afa6-62e5-4887-85d3-d591e2abc42f",
                    "category": "OTHER_EXPENSE",
                    "role": "SHARE_REST",
                    "date": "2026-11-24",
                    "amount": 2500000,
                    "currency": "VND",
                    "amountVnd": 2500000,
                    "cadence": null,
                    "monthlyEquivalentVnd": null
                  }
                ]
              }
            }
          ],
          "rules": [
            {
              "ruleId": "SPENDING_EXCEEDS_INCOME",
              "status": "OK",
              "dependsOn": null,
              "observed": {
                "value": 88000000,
                "unit": "VND",
                "subject": null,
                "date": null
              },
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 0,
                "unit": "VND",
                "property": null
              },
              "evidence": [
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "c23ede47-04d1-46a2-a648-ebffb41d7b77",
                  "category": "LIVING_COSTS",
                  "role": "EXPENSE",
                  "date": "2026-11-03",
                  "amount": 23400000,
                  "currency": "VND",
                  "amountVnd": 23400000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "75d689de-b37c-4638-89ce-6117341d366b",
                  "category": "SALARY",
                  "role": "INCOME",
                  "date": "2026-11-05",
                  "amount": 132000000,
                  "currency": "VND",
                  "amountVnd": 132000000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "e96d4d74-aa20-445a-8159-c9a79b7ff349",
                  "category": "EDUCATION",
                  "role": "EXPENSE",
                  "date": "2026-11-08",
                  "amount": 12800000,
                  "currency": "VND",
                  "amountVnd": 12800000,
                  "cadence": null,
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "0b9c97d9-2d94-4ff2-ab59-71e305e28b20",
                  "category": "RENTAL_INCOME",
                  "role": "INCOME",
                  "date": "2026-11-10",
                  "amount": 14800000,
                  "currency": "VND",
                  "amountVnd": 14800000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "ede5fdb9-646c-4200-9c7f-32ef9b952198",
                  "category": "BUSINESS_INCOME",
                  "role": "INCOME",
                  "date": "2026-11-12",
                  "amount": 26200000,
                  "currency": "VND",
                  "amountVnd": 26200000,
                  "cadence": null,
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "0e6907b4-0ac1-4000-873f-0e0eb4de448f",
                  "category": "HEALTHCARE",
                  "role": "EXPENSE",
                  "date": "2026-11-14",
                  "amount": 4650000,
                  "currency": "VND",
                  "amountVnd": 4650000,
                  "cadence": null,
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "6374e3a7-1caa-421b-a51c-9849540b0aa6",
                  "category": "DIVIDEND",
                  "role": "INCOME",
                  "date": "2026-11-15",
                  "amount": 150,
                  "currency": "USD",
                  "amountVnd": 3765000,
                  "cadence": "QUARTERLY",
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "8e6f74c9-33c4-47d4-862c-a2f4fb4ecf0e",
                  "category": "INSURANCE",
                  "role": "EXPENSE",
                  "date": "2026-11-16",
                  "amount": 5400000,
                  "currency": "VND",
                  "amountVnd": 5400000,
                  "cadence": "YEARLY",
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "cc5a0a53-59f4-4ac2-bd3f-ce62da9f038a",
                  "category": "OTHER_INCOME",
                  "role": "INCOME",
                  "date": "2026-11-18",
                  "amount": 235000,
                  "currency": "VND",
                  "amountVnd": 235000,
                  "cadence": null,
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "36ebaf64-5e12-44ff-859f-40a06af95974",
                  "category": "BOND_OR_FUND_INCOME",
                  "role": "INCOME",
                  "date": "2026-11-20",
                  "amount": 1500000,
                  "currency": "VND",
                  "amountVnd": 1500000,
                  "cadence": "QUARTERLY",
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "66567388-95b4-404a-98e7-e2d64b55cdd2",
                  "category": "HOUSING",
                  "role": "EXPENSE",
                  "date": "2026-11-20",
                  "amount": 18750000,
                  "currency": "VND",
                  "amountVnd": 18750000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "9a45d13b-bc47-499c-aad5-b673f7f4c3dc",
                  "category": "INTEREST_PAYMENT",
                  "role": "EXPENSE",
                  "date": "2026-11-20",
                  "amount": 6250000,
                  "currency": "VND",
                  "amountVnd": 6250000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "9d2153bc-16e5-4aa0-9b8a-92d36aaf4b2c",
                  "category": "DEBT_PRINCIPAL_PAYMENT",
                  "role": "EXPENSE",
                  "date": "2026-11-20",
                  "amount": 10000000,
                  "currency": "VND",
                  "amountVnd": 10000000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "f28b8730-a455-46a7-8a29-0a85c59e74aa",
                  "category": "TAX_AND_FEES",
                  "role": "EXPENSE",
                  "date": "2026-11-22",
                  "amount": 8250000,
                  "currency": "VND",
                  "amountVnd": 8250000,
                  "cadence": "QUARTERLY",
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "76a0afa6-62e5-4887-85d3-d591e2abc42f",
                  "category": "OTHER_EXPENSE",
                  "role": "EXPENSE",
                  "date": "2026-11-24",
                  "amount": 2500000,
                  "currency": "VND",
                  "amountVnd": 2500000,
                  "cadence": null,
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "be494051-c2f7-4803-a9d1-932a14940145",
                  "category": "DEPOSIT_INTEREST",
                  "role": "INCOME",
                  "date": "2026-11-25",
                  "amount": 1500000,
                  "currency": "VND",
                  "amountVnd": 1500000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": null
                }
              ],
              "notEvaluatedReason": null
            },
            {
              "ruleId": "FORECAST_CASH_NEGATIVE",
              "status": "OK",
              "dependsOn": "FORECAST_MINIMUM_CASH_BALANCE",
              "observed": {
                "value": 626600000,
                "unit": "VND",
                "subject": null,
                "date": "2026-12-03"
              },
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 0,
                "unit": "VND",
                "property": null
              },
              "evidence": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "8debc358-2f2f-425f-a48f-bf92eca0e1bd",
                  "category": "CASH",
                  "role": "OPENING_BALANCE",
                  "date": "2026-11-25",
                  "amount": 148000000,
                  "currency": "VND",
                  "amountVnd": 148000000,
                  "cadence": null,
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "ASSET",
                  "sourceId": "cd3957a8-4df9-424f-815a-93d781e85d54",
                  "category": "BANK_ACCOUNT",
                  "role": "OPENING_BALANCE",
                  "date": "2026-11-24",
                  "amount": 20000,
                  "currency": "USD",
                  "amountVnd": 502000000,
                  "cadence": null,
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "c23ede47-04d1-46a2-a648-ebffb41d7b77",
                  "category": "LIVING_COSTS",
                  "role": "PROJECTED_EXPENSE",
                  "date": "2026-12-03",
                  "amount": 23400000,
                  "currency": "VND",
                  "amountVnd": 23400000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": null
                }
              ],
              "notEvaluatedReason": null
            },
            {
              "ruleId": "RESERVE_BELOW_REFERENCE",
              "status": "OK",
              "dependsOn": "EMERGENCY_RESERVE_MONTHS",
              "observed": {
                "value": 30,
                "unit": "MONTHS",
                "subject": null,
                "date": null
              },
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 3,
                "unit": "MONTHS",
                "property": "min-reserve-months"
              },
              "evidence": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "cd3957a8-4df9-424f-815a-93d781e85d54",
                  "category": "BANK_ACCOUNT",
                  "role": "NUMERATOR",
                  "date": "2026-11-24",
                  "amount": 20000,
                  "currency": "USD",
                  "amountVnd": 502000000,
                  "cadence": null,
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "ASSET",
                  "sourceId": "8debc358-2f2f-425f-a48f-bf92eca0e1bd",
                  "category": "CASH",
                  "role": "NUMERATOR",
                  "date": "2026-11-25",
                  "amount": 148000000,
                  "currency": "VND",
                  "amountVnd": 148000000,
                  "cadence": null,
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "ASSET",
                  "sourceId": "1c9fa9d3-efc3-47fc-a52d-f88aaae8dd90",
                  "category": "TERM_DEPOSIT",
                  "role": "NUMERATOR",
                  "date": "2026-11-21",
                  "amount": 1200000000,
                  "currency": "VND",
                  "amountVnd": 1200000000,
                  "cadence": null,
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "66567388-95b4-404a-98e7-e2d64b55cdd2",
                  "category": "HOUSING",
                  "role": "DENOMINATOR",
                  "date": "2026-01-20",
                  "amount": 18750000,
                  "currency": "VND",
                  "amountVnd": 18750000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": 18750000
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "8e6f74c9-33c4-47d4-862c-a2f4fb4ecf0e",
                  "category": "INSURANCE",
                  "role": "DENOMINATOR",
                  "date": "2025-11-16",
                  "amount": 5400000,
                  "currency": "VND",
                  "amountVnd": 5400000,
                  "cadence": "YEARLY",
                  "monthlyEquivalentVnd": 450000
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "9a45d13b-bc47-499c-aad5-b673f7f4c3dc",
                  "category": "INTEREST_PAYMENT",
                  "role": "DENOMINATOR",
                  "date": "2026-01-20",
                  "amount": 6250000,
                  "currency": "VND",
                  "amountVnd": 6250000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": 6250000
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "9d2153bc-16e5-4aa0-9b8a-92d36aaf4b2c",
                  "category": "DEBT_PRINCIPAL_PAYMENT",
                  "role": "DENOMINATOR",
                  "date": "2026-01-20",
                  "amount": 10000000,
                  "currency": "VND",
                  "amountVnd": 10000000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": 10000000
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "c23ede47-04d1-46a2-a648-ebffb41d7b77",
                  "category": "LIVING_COSTS",
                  "role": "DENOMINATOR",
                  "date": "2026-01-03",
                  "amount": 23400000,
                  "currency": "VND",
                  "amountVnd": 23400000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": 23400000
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "f28b8730-a455-46a7-8a29-0a85c59e74aa",
                  "category": "TAX_AND_FEES",
                  "role": "DENOMINATOR",
                  "date": "2026-11-22",
                  "amount": 8250000,
                  "currency": "VND",
                  "amountVnd": 8250000,
                  "cadence": "QUARTERLY",
                  "monthlyEquivalentVnd": 2750000
                }
              ],
              "notEvaluatedReason": null
            },
            {
              "ruleId": "HIGH_DEBT_PAYMENT_BURDEN",
              "status": "OK",
              "dependsOn": "DEBT_PAYMENT_BURDEN",
              "observed": {
                "value": 0.090278,
                "unit": "FRACTION",
                "subject": null,
                "date": null
              },
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 0.35,
                "unit": "FRACTION",
                "property": "max-debt-payment-burden"
              },
              "evidence": [
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "9a45d13b-bc47-499c-aad5-b673f7f4c3dc",
                  "category": "INTEREST_PAYMENT",
                  "role": "NUMERATOR",
                  "date": "2026-11-20",
                  "amount": 6250000,
                  "currency": "VND",
                  "amountVnd": 6250000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "9d2153bc-16e5-4aa0-9b8a-92d36aaf4b2c",
                  "category": "DEBT_PRINCIPAL_PAYMENT",
                  "role": "NUMERATOR",
                  "date": "2026-11-20",
                  "amount": 10000000,
                  "currency": "VND",
                  "amountVnd": 10000000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "75d689de-b37c-4638-89ce-6117341d366b",
                  "category": "SALARY",
                  "role": "DENOMINATOR",
                  "date": "2026-11-05",
                  "amount": 132000000,
                  "currency": "VND",
                  "amountVnd": 132000000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "0b9c97d9-2d94-4ff2-ab59-71e305e28b20",
                  "category": "RENTAL_INCOME",
                  "role": "DENOMINATOR",
                  "date": "2026-11-10",
                  "amount": 14800000,
                  "currency": "VND",
                  "amountVnd": 14800000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "ede5fdb9-646c-4200-9c7f-32ef9b952198",
                  "category": "BUSINESS_INCOME",
                  "role": "DENOMINATOR",
                  "date": "2026-11-12",
                  "amount": 26200000,
                  "currency": "VND",
                  "amountVnd": 26200000,
                  "cadence": null,
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "6374e3a7-1caa-421b-a51c-9849540b0aa6",
                  "category": "DIVIDEND",
                  "role": "DENOMINATOR",
                  "date": "2026-11-15",
                  "amount": 150,
                  "currency": "USD",
                  "amountVnd": 3765000,
                  "cadence": "QUARTERLY",
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "cc5a0a53-59f4-4ac2-bd3f-ce62da9f038a",
                  "category": "OTHER_INCOME",
                  "role": "DENOMINATOR",
                  "date": "2026-11-18",
                  "amount": 235000,
                  "currency": "VND",
                  "amountVnd": 235000,
                  "cadence": null,
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "36ebaf64-5e12-44ff-859f-40a06af95974",
                  "category": "BOND_OR_FUND_INCOME",
                  "role": "DENOMINATOR",
                  "date": "2026-11-20",
                  "amount": 1500000,
                  "currency": "VND",
                  "amountVnd": 1500000,
                  "cadence": "QUARTERLY",
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "be494051-c2f7-4803-a9d1-932a14940145",
                  "category": "DEPOSIT_INTEREST",
                  "role": "DENOMINATOR",
                  "date": "2026-11-25",
                  "amount": 1500000,
                  "currency": "VND",
                  "amountVnd": 1500000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": null
                }
              ],
              "notEvaluatedReason": null
            },
            {
              "ruleId": "LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS",
              "status": "OK",
              "dependsOn": null,
              "observed": {
                "value": 650000000,
                "unit": "VND",
                "subject": null,
                "date": null
              },
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 50750000,
                "unit": "VND",
                "property": "due-window-days"
              },
              "evidence": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "cd3957a8-4df9-424f-815a-93d781e85d54",
                  "category": "BANK_ACCOUNT",
                  "role": "CASH_ACCOUNT",
                  "date": "2026-11-24",
                  "amount": 20000,
                  "currency": "USD",
                  "amountVnd": 502000000,
                  "cadence": null,
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "ASSET",
                  "sourceId": "8debc358-2f2f-425f-a48f-bf92eca0e1bd",
                  "category": "CASH",
                  "role": "CASH_ACCOUNT",
                  "date": "2026-11-25",
                  "amount": 148000000,
                  "currency": "VND",
                  "amountVnd": 148000000,
                  "cadence": null,
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "LIABILITY",
                  "sourceId": "2e75bdc4-0e13-4b82-853f-496f74177e7a",
                  "category": "CREDIT_CARD_BALANCE",
                  "role": "MATURITY_DUE",
                  "date": "2026-11-30",
                  "amount": 32000000,
                  "currency": "VND",
                  "amountVnd": 32000000,
                  "cadence": null,
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "LIABILITY",
                  "sourceId": "96ae5201-288c-48f2-ac23-802349c89891",
                  "category": "BANK_LOAN",
                  "role": "PAYMENT_DUE",
                  "date": "2026-12-20",
                  "amount": 18750000,
                  "currency": "VND",
                  "amountVnd": 18750000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": null
                }
              ],
              "notEvaluatedReason": null
            },
            {
              "ruleId": "INCOME_CONCENTRATION",
              "status": "ATTENTION",
              "dependsOn": null,
              "observed": {
                "value": 0.733333,
                "unit": "FRACTION",
                "subject": "SALARY",
                "date": null
              },
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 0.6,
                "unit": "FRACTION",
                "property": "max-income-source-share"
              },
              "evidence": [
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "75d689de-b37c-4638-89ce-6117341d366b",
                  "category": "SALARY",
                  "role": "INCOME",
                  "date": "2026-11-05",
                  "amount": 132000000,
                  "currency": "VND",
                  "amountVnd": 132000000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": null
                }
              ],
              "notEvaluatedReason": null
            }
          ]
        },
        "the same records before any rate is declared: partial, no rule judged": {
          "assumptions": {
            "asOfDate": "2026-11-27",
            "timeZone": "Asia/Ho_Chi_Minh",
            "month": "2026-11",
            "monthFrom": "2026-11-01",
            "monthTo": "2026-11-30",
            "forecastHorizon": {
              "from": "2026-12-01",
              "to": "2027-02-28"
            },
            "obligationWindow": {
              "from": "2026-11-27",
              "to": "2026-12-27"
            },
            "liquidAssetCategories": [
              "CASH",
              "BANK_ACCOUNT",
              "TERM_DEPOSIT"
            ],
            "cashAccountCategories": [
              "CASH",
              "BANK_ACCOUNT"
            ],
            "essentialCategories": [
              "LIVING_COSTS",
              "HOUSING",
              "HEALTHCARE",
              "INSURANCE",
              "TAX_AND_FEES",
              "DEBT_PRINCIPAL_PAYMENT",
              "INTEREST_PAYMENT"
            ],
            "debtPaymentCategories": [
              "DEBT_PRINCIPAL_PAYMENT",
              "INTEREST_PAYMENT"
            ],
            "exchangeRate": null
          },
          "thresholds": {
            "reserveOkMinMonths": 6,
            "minReserveMonths": 3,
            "debtBurdenOkMax": 0.25,
            "maxDebtPaymentBurden": 0.35,
            "passiveIncomeHighMin": 0.5,
            "passiveIncomeMediumMin": 0.2,
            "essentialShareOkMax": 0.7,
            "essentialShareWatchMax": 0.8,
            "dueWindowDays": 30,
            "maxIncomeSourceShare": 0.6
          },
          "indicators": [
            {
              "indicatorId": "EMERGENCY_RESERVE_MONTHS",
              "availability": "PARTIAL",
              "value": 21.9,
              "unit": "MONTHS",
              "band": null,
              "bandNotDeterminedReason": "PARTIAL_INPUTS",
              "unavailableReason": null,
              "partialReason": "MISSING_EXCHANGE_RATE",
              "calculation": {
                "formula": "LIQUID_ASSETS_OVER_MONTHLY_RECURRING_ESSENTIAL_EXPENSE",
                "numeratorVnd": 1348000000,
                "denominatorVnd": 61600000,
                "referenceVnd": null,
                "observedOn": null,
                "sources": [
                  {
                    "sourceType": "ASSET",
                    "sourceId": "b740b482-947d-4c3b-9f69-3bcfeb60e142",
                    "category": "BANK_ACCOUNT",
                    "role": "NUMERATOR",
                    "date": "2026-11-24",
                    "amount": 20000,
                    "currency": "USD",
                    "amountVnd": null,
                    "cadence": null,
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "ASSET",
                    "sourceId": "333980ae-ef8f-4545-b0dc-a3001110c92d",
                    "category": "CASH",
                    "role": "NUMERATOR",
                    "date": "2026-11-25",
                    "amount": 148000000,
                    "currency": "VND",
                    "amountVnd": 148000000,
                    "cadence": null,
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "ASSET",
                    "sourceId": "74641b8a-9ed8-4d69-bae8-af112c315f6b",
                    "category": "TERM_DEPOSIT",
                    "role": "NUMERATOR",
                    "date": "2026-11-21",
                    "amount": 1200000000,
                    "currency": "VND",
                    "amountVnd": 1200000000,
                    "cadence": null,
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "2ce3ce49-b26a-481f-bf23-e29713e4eca1",
                    "category": "DEBT_PRINCIPAL_PAYMENT",
                    "role": "DENOMINATOR",
                    "date": "2026-01-20",
                    "amount": 10000000,
                    "currency": "VND",
                    "amountVnd": 10000000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": 10000000
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "948f1453-fa5a-44f6-aa0f-a9c27b52a19f",
                    "category": "INTEREST_PAYMENT",
                    "role": "DENOMINATOR",
                    "date": "2026-01-20",
                    "amount": 6250000,
                    "currency": "VND",
                    "amountVnd": 6250000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": 6250000
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "a3b942ed-823e-4c7a-9eed-6acfaba4be66",
                    "category": "HOUSING",
                    "role": "DENOMINATOR",
                    "date": "2026-01-20",
                    "amount": 18750000,
                    "currency": "VND",
                    "amountVnd": 18750000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": 18750000
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "b30f9d43-7735-4328-a5f8-860482b533c2",
                    "category": "LIVING_COSTS",
                    "role": "DENOMINATOR",
                    "date": "2026-01-03",
                    "amount": 23400000,
                    "currency": "VND",
                    "amountVnd": 23400000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": 23400000
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "d10c48fd-2409-4fc5-8891-5de8fdfacacd",
                    "category": "INSURANCE",
                    "role": "DENOMINATOR",
                    "date": "2025-11-16",
                    "amount": 5400000,
                    "currency": "VND",
                    "amountVnd": 5400000,
                    "cadence": "YEARLY",
                    "monthlyEquivalentVnd": 450000
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "e1d72ca1-1524-4a6c-b7d8-bc94ae214b00",
                    "category": "TAX_AND_FEES",
                    "role": "DENOMINATOR",
                    "date": "2026-11-22",
                    "amount": 8250000,
                    "currency": "VND",
                    "amountVnd": 8250000,
                    "cadence": "QUARTERLY",
                    "monthlyEquivalentVnd": 2750000
                  }
                ]
              }
            },
            {
              "indicatorId": "DEBT_PAYMENT_BURDEN",
              "availability": "PARTIAL",
              "value": 0.092206,
              "unit": "FRACTION",
              "band": null,
              "bandNotDeterminedReason": "PARTIAL_INPUTS",
              "unavailableReason": null,
              "partialReason": "MISSING_EXCHANGE_RATE",
              "calculation": {
                "formula": "DEBT_PAYMENTS_OVER_INCOME",
                "numeratorVnd": 16250000,
                "denominatorVnd": 176235000,
                "referenceVnd": null,
                "observedOn": null,
                "sources": [
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "2ce3ce49-b26a-481f-bf23-e29713e4eca1",
                    "category": "DEBT_PRINCIPAL_PAYMENT",
                    "role": "NUMERATOR",
                    "date": "2026-11-20",
                    "amount": 10000000,
                    "currency": "VND",
                    "amountVnd": 10000000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "948f1453-fa5a-44f6-aa0f-a9c27b52a19f",
                    "category": "INTEREST_PAYMENT",
                    "role": "NUMERATOR",
                    "date": "2026-11-20",
                    "amount": 6250000,
                    "currency": "VND",
                    "amountVnd": 6250000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "bcb34916-f567-4e16-a905-4f27f9343066",
                    "category": "SALARY",
                    "role": "DENOMINATOR",
                    "date": "2026-11-05",
                    "amount": 132000000,
                    "currency": "VND",
                    "amountVnd": 132000000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "b04b58b6-0a83-4f1d-826e-1adeaef71859",
                    "category": "RENTAL_INCOME",
                    "role": "DENOMINATOR",
                    "date": "2026-11-10",
                    "amount": 14800000,
                    "currency": "VND",
                    "amountVnd": 14800000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "b6c15bf5-a5af-4119-8f47-3ea9e4807ab2",
                    "category": "BUSINESS_INCOME",
                    "role": "DENOMINATOR",
                    "date": "2026-11-12",
                    "amount": 26200000,
                    "currency": "VND",
                    "amountVnd": 26200000,
                    "cadence": null,
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "be0a294d-8114-46b2-908a-230450f09508",
                    "category": "DIVIDEND",
                    "role": "DENOMINATOR",
                    "date": "2026-11-15",
                    "amount": 150,
                    "currency": "USD",
                    "amountVnd": null,
                    "cadence": "QUARTERLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "639c4bc7-c1a2-4e89-9c92-90b9ae0e1b22",
                    "category": "OTHER_INCOME",
                    "role": "DENOMINATOR",
                    "date": "2026-11-18",
                    "amount": 235000,
                    "currency": "VND",
                    "amountVnd": 235000,
                    "cadence": null,
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "0b07abb6-b9a6-4102-95ba-6967710c42d1",
                    "category": "BOND_OR_FUND_INCOME",
                    "role": "DENOMINATOR",
                    "date": "2026-11-20",
                    "amount": 1500000,
                    "currency": "VND",
                    "amountVnd": 1500000,
                    "cadence": "QUARTERLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "79eeed71-9864-45d3-9a7d-2fcaf44c7d31",
                    "category": "DEPOSIT_INTEREST",
                    "role": "DENOMINATOR",
                    "date": "2026-11-25",
                    "amount": 1500000,
                    "currency": "VND",
                    "amountVnd": 1500000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": null
                  }
                ]
              }
            },
            {
              "indicatorId": "FORECAST_MINIMUM_CASH_BALANCE",
              "availability": "PARTIAL",
              "value": 124600000,
              "unit": "VND",
              "band": null,
              "bandNotDeterminedReason": "PARTIAL_INPUTS",
              "unavailableReason": null,
              "partialReason": "MISSING_EXCHANGE_RATE",
              "calculation": {
                "formula": "LOWEST_PROJECTED_CASH_BALANCE",
                "numeratorVnd": null,
                "denominatorVnd": null,
                "referenceVnd": 61600000,
                "observedOn": "2026-12-03",
                "sources": [
                  {
                    "sourceType": "ASSET",
                    "sourceId": "333980ae-ef8f-4545-b0dc-a3001110c92d",
                    "category": "CASH",
                    "role": "OPENING_BALANCE",
                    "date": "2026-11-25",
                    "amount": 148000000,
                    "currency": "VND",
                    "amountVnd": 148000000,
                    "cadence": null,
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "ASSET",
                    "sourceId": "b740b482-947d-4c3b-9f69-3bcfeb60e142",
                    "category": "BANK_ACCOUNT",
                    "role": "OPENING_BALANCE",
                    "date": "2026-11-24",
                    "amount": 20000,
                    "currency": "USD",
                    "amountVnd": null,
                    "cadence": null,
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "b30f9d43-7735-4328-a5f8-860482b533c2",
                    "category": "LIVING_COSTS",
                    "role": "PROJECTED_EXPENSE",
                    "date": "2026-12-03",
                    "amount": 23400000,
                    "currency": "VND",
                    "amountVnd": 23400000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": null
                  }
                ]
              }
            },
            {
              "indicatorId": "PASSIVE_INCOME_SHARE",
              "availability": "PARTIAL",
              "value": 0.101002,
              "unit": "FRACTION",
              "band": null,
              "bandNotDeterminedReason": "PARTIAL_INPUTS",
              "unavailableReason": null,
              "partialReason": "MISSING_EXCHANGE_RATE",
              "calculation": {
                "formula": "ASSET_LINKED_INCOME_OVER_INCOME",
                "numeratorVnd": 17800000,
                "denominatorVnd": 176235000,
                "referenceVnd": null,
                "observedOn": null,
                "sources": [
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "bcb34916-f567-4e16-a905-4f27f9343066",
                    "category": "SALARY",
                    "role": "SHARE_REST",
                    "date": "2026-11-05",
                    "amount": 132000000,
                    "currency": "VND",
                    "amountVnd": 132000000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "b04b58b6-0a83-4f1d-826e-1adeaef71859",
                    "category": "RENTAL_INCOME",
                    "role": "SHARE_PART",
                    "date": "2026-11-10",
                    "amount": 14800000,
                    "currency": "VND",
                    "amountVnd": 14800000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "b6c15bf5-a5af-4119-8f47-3ea9e4807ab2",
                    "category": "BUSINESS_INCOME",
                    "role": "SHARE_REST",
                    "date": "2026-11-12",
                    "amount": 26200000,
                    "currency": "VND",
                    "amountVnd": 26200000,
                    "cadence": null,
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "be0a294d-8114-46b2-908a-230450f09508",
                    "category": "DIVIDEND",
                    "role": "SHARE_PART",
                    "date": "2026-11-15",
                    "amount": 150,
                    "currency": "USD",
                    "amountVnd": null,
                    "cadence": "QUARTERLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "639c4bc7-c1a2-4e89-9c92-90b9ae0e1b22",
                    "category": "OTHER_INCOME",
                    "role": "SHARE_REST",
                    "date": "2026-11-18",
                    "amount": 235000,
                    "currency": "VND",
                    "amountVnd": 235000,
                    "cadence": null,
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "0b07abb6-b9a6-4102-95ba-6967710c42d1",
                    "category": "BOND_OR_FUND_INCOME",
                    "role": "SHARE_PART",
                    "date": "2026-11-20",
                    "amount": 1500000,
                    "currency": "VND",
                    "amountVnd": 1500000,
                    "cadence": "QUARTERLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "79eeed71-9864-45d3-9a7d-2fcaf44c7d31",
                    "category": "DEPOSIT_INTEREST",
                    "role": "SHARE_PART",
                    "date": "2026-11-25",
                    "amount": 1500000,
                    "currency": "VND",
                    "amountVnd": 1500000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": null
                  }
                ]
              }
            },
            {
              "indicatorId": "ESSENTIAL_EXPENSE_SHARE",
              "availability": "COMPLETE",
              "value": 0.833696,
              "unit": "FRACTION",
              "band": "ATTENTION",
              "bandNotDeterminedReason": null,
              "unavailableReason": null,
              "partialReason": null,
              "calculation": {
                "formula": "ESSENTIAL_EXPENSE_OVER_EXPENSE",
                "numeratorVnd": 76700000,
                "denominatorVnd": 92000000,
                "referenceVnd": null,
                "observedOn": null,
                "sources": [
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "b30f9d43-7735-4328-a5f8-860482b533c2",
                    "category": "LIVING_COSTS",
                    "role": "SHARE_PART",
                    "date": "2026-11-03",
                    "amount": 23400000,
                    "currency": "VND",
                    "amountVnd": 23400000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "0cde1661-f3d5-4acd-8a6f-021ac5e4e347",
                    "category": "EDUCATION",
                    "role": "SHARE_REST",
                    "date": "2026-11-08",
                    "amount": 12800000,
                    "currency": "VND",
                    "amountVnd": 12800000,
                    "cadence": null,
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "16a8477b-572c-48c6-9ea4-678e29e60585",
                    "category": "HEALTHCARE",
                    "role": "SHARE_PART",
                    "date": "2026-11-14",
                    "amount": 4650000,
                    "currency": "VND",
                    "amountVnd": 4650000,
                    "cadence": null,
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "d10c48fd-2409-4fc5-8891-5de8fdfacacd",
                    "category": "INSURANCE",
                    "role": "SHARE_PART",
                    "date": "2026-11-16",
                    "amount": 5400000,
                    "currency": "VND",
                    "amountVnd": 5400000,
                    "cadence": "YEARLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "2ce3ce49-b26a-481f-bf23-e29713e4eca1",
                    "category": "DEBT_PRINCIPAL_PAYMENT",
                    "role": "SHARE_PART",
                    "date": "2026-11-20",
                    "amount": 10000000,
                    "currency": "VND",
                    "amountVnd": 10000000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "948f1453-fa5a-44f6-aa0f-a9c27b52a19f",
                    "category": "INTEREST_PAYMENT",
                    "role": "SHARE_PART",
                    "date": "2026-11-20",
                    "amount": 6250000,
                    "currency": "VND",
                    "amountVnd": 6250000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "a3b942ed-823e-4c7a-9eed-6acfaba4be66",
                    "category": "HOUSING",
                    "role": "SHARE_PART",
                    "date": "2026-11-20",
                    "amount": 18750000,
                    "currency": "VND",
                    "amountVnd": 18750000,
                    "cadence": "MONTHLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "e1d72ca1-1524-4a6c-b7d8-bc94ae214b00",
                    "category": "TAX_AND_FEES",
                    "role": "SHARE_PART",
                    "date": "2026-11-22",
                    "amount": 8250000,
                    "currency": "VND",
                    "amountVnd": 8250000,
                    "cadence": "QUARTERLY",
                    "monthlyEquivalentVnd": null
                  },
                  {
                    "sourceType": "CASH_FLOW_ENTRY",
                    "sourceId": "c08e3db8-bfe0-42c7-8937-276edebaf4ae",
                    "category": "OTHER_EXPENSE",
                    "role": "SHARE_REST",
                    "date": "2026-11-24",
                    "amount": 2500000,
                    "currency": "VND",
                    "amountVnd": 2500000,
                    "cadence": null,
                    "monthlyEquivalentVnd": null
                  }
                ]
              }
            }
          ],
          "rules": [
            {
              "ruleId": "SPENDING_EXCEEDS_INCOME",
              "status": "NOT_EVALUATED",
              "dependsOn": null,
              "observed": null,
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 0,
                "unit": "VND",
                "property": null
              },
              "evidence": [
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "be0a294d-8114-46b2-908a-230450f09508",
                  "category": "DIVIDEND",
                  "role": "INCOME",
                  "date": "2026-11-15",
                  "amount": 150,
                  "currency": "USD",
                  "amountVnd": null,
                  "cadence": "QUARTERLY",
                  "monthlyEquivalentVnd": null
                }
              ],
              "notEvaluatedReason": "MISSING_EXCHANGE_RATE"
            },
            {
              "ruleId": "FORECAST_CASH_NEGATIVE",
              "status": "NOT_EVALUATED",
              "dependsOn": "FORECAST_MINIMUM_CASH_BALANCE",
              "observed": null,
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 0,
                "unit": "VND",
                "property": null
              },
              "evidence": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "333980ae-ef8f-4545-b0dc-a3001110c92d",
                  "category": "CASH",
                  "role": "OPENING_BALANCE",
                  "date": "2026-11-25",
                  "amount": 148000000,
                  "currency": "VND",
                  "amountVnd": 148000000,
                  "cadence": null,
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "ASSET",
                  "sourceId": "b740b482-947d-4c3b-9f69-3bcfeb60e142",
                  "category": "BANK_ACCOUNT",
                  "role": "OPENING_BALANCE",
                  "date": "2026-11-24",
                  "amount": 20000,
                  "currency": "USD",
                  "amountVnd": null,
                  "cadence": null,
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "b30f9d43-7735-4328-a5f8-860482b533c2",
                  "category": "LIVING_COSTS",
                  "role": "PROJECTED_EXPENSE",
                  "date": "2026-12-03",
                  "amount": 23400000,
                  "currency": "VND",
                  "amountVnd": 23400000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": null
                }
              ],
              "notEvaluatedReason": "INDICATOR_PARTIAL"
            },
            {
              "ruleId": "RESERVE_BELOW_REFERENCE",
              "status": "NOT_EVALUATED",
              "dependsOn": "EMERGENCY_RESERVE_MONTHS",
              "observed": null,
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 3,
                "unit": "MONTHS",
                "property": "min-reserve-months"
              },
              "evidence": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "b740b482-947d-4c3b-9f69-3bcfeb60e142",
                  "category": "BANK_ACCOUNT",
                  "role": "NUMERATOR",
                  "date": "2026-11-24",
                  "amount": 20000,
                  "currency": "USD",
                  "amountVnd": null,
                  "cadence": null,
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "ASSET",
                  "sourceId": "333980ae-ef8f-4545-b0dc-a3001110c92d",
                  "category": "CASH",
                  "role": "NUMERATOR",
                  "date": "2026-11-25",
                  "amount": 148000000,
                  "currency": "VND",
                  "amountVnd": 148000000,
                  "cadence": null,
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "ASSET",
                  "sourceId": "74641b8a-9ed8-4d69-bae8-af112c315f6b",
                  "category": "TERM_DEPOSIT",
                  "role": "NUMERATOR",
                  "date": "2026-11-21",
                  "amount": 1200000000,
                  "currency": "VND",
                  "amountVnd": 1200000000,
                  "cadence": null,
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "2ce3ce49-b26a-481f-bf23-e29713e4eca1",
                  "category": "DEBT_PRINCIPAL_PAYMENT",
                  "role": "DENOMINATOR",
                  "date": "2026-01-20",
                  "amount": 10000000,
                  "currency": "VND",
                  "amountVnd": 10000000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": 10000000
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "948f1453-fa5a-44f6-aa0f-a9c27b52a19f",
                  "category": "INTEREST_PAYMENT",
                  "role": "DENOMINATOR",
                  "date": "2026-01-20",
                  "amount": 6250000,
                  "currency": "VND",
                  "amountVnd": 6250000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": 6250000
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "a3b942ed-823e-4c7a-9eed-6acfaba4be66",
                  "category": "HOUSING",
                  "role": "DENOMINATOR",
                  "date": "2026-01-20",
                  "amount": 18750000,
                  "currency": "VND",
                  "amountVnd": 18750000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": 18750000
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "b30f9d43-7735-4328-a5f8-860482b533c2",
                  "category": "LIVING_COSTS",
                  "role": "DENOMINATOR",
                  "date": "2026-01-03",
                  "amount": 23400000,
                  "currency": "VND",
                  "amountVnd": 23400000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": 23400000
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "d10c48fd-2409-4fc5-8891-5de8fdfacacd",
                  "category": "INSURANCE",
                  "role": "DENOMINATOR",
                  "date": "2025-11-16",
                  "amount": 5400000,
                  "currency": "VND",
                  "amountVnd": 5400000,
                  "cadence": "YEARLY",
                  "monthlyEquivalentVnd": 450000
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "e1d72ca1-1524-4a6c-b7d8-bc94ae214b00",
                  "category": "TAX_AND_FEES",
                  "role": "DENOMINATOR",
                  "date": "2026-11-22",
                  "amount": 8250000,
                  "currency": "VND",
                  "amountVnd": 8250000,
                  "cadence": "QUARTERLY",
                  "monthlyEquivalentVnd": 2750000
                }
              ],
              "notEvaluatedReason": "INDICATOR_PARTIAL"
            },
            {
              "ruleId": "HIGH_DEBT_PAYMENT_BURDEN",
              "status": "NOT_EVALUATED",
              "dependsOn": "DEBT_PAYMENT_BURDEN",
              "observed": null,
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 0.35,
                "unit": "FRACTION",
                "property": "max-debt-payment-burden"
              },
              "evidence": [
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "2ce3ce49-b26a-481f-bf23-e29713e4eca1",
                  "category": "DEBT_PRINCIPAL_PAYMENT",
                  "role": "NUMERATOR",
                  "date": "2026-11-20",
                  "amount": 10000000,
                  "currency": "VND",
                  "amountVnd": 10000000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "948f1453-fa5a-44f6-aa0f-a9c27b52a19f",
                  "category": "INTEREST_PAYMENT",
                  "role": "NUMERATOR",
                  "date": "2026-11-20",
                  "amount": 6250000,
                  "currency": "VND",
                  "amountVnd": 6250000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "bcb34916-f567-4e16-a905-4f27f9343066",
                  "category": "SALARY",
                  "role": "DENOMINATOR",
                  "date": "2026-11-05",
                  "amount": 132000000,
                  "currency": "VND",
                  "amountVnd": 132000000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "b04b58b6-0a83-4f1d-826e-1adeaef71859",
                  "category": "RENTAL_INCOME",
                  "role": "DENOMINATOR",
                  "date": "2026-11-10",
                  "amount": 14800000,
                  "currency": "VND",
                  "amountVnd": 14800000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "b6c15bf5-a5af-4119-8f47-3ea9e4807ab2",
                  "category": "BUSINESS_INCOME",
                  "role": "DENOMINATOR",
                  "date": "2026-11-12",
                  "amount": 26200000,
                  "currency": "VND",
                  "amountVnd": 26200000,
                  "cadence": null,
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "be0a294d-8114-46b2-908a-230450f09508",
                  "category": "DIVIDEND",
                  "role": "DENOMINATOR",
                  "date": "2026-11-15",
                  "amount": 150,
                  "currency": "USD",
                  "amountVnd": null,
                  "cadence": "QUARTERLY",
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "639c4bc7-c1a2-4e89-9c92-90b9ae0e1b22",
                  "category": "OTHER_INCOME",
                  "role": "DENOMINATOR",
                  "date": "2026-11-18",
                  "amount": 235000,
                  "currency": "VND",
                  "amountVnd": 235000,
                  "cadence": null,
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "0b07abb6-b9a6-4102-95ba-6967710c42d1",
                  "category": "BOND_OR_FUND_INCOME",
                  "role": "DENOMINATOR",
                  "date": "2026-11-20",
                  "amount": 1500000,
                  "currency": "VND",
                  "amountVnd": 1500000,
                  "cadence": "QUARTERLY",
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "79eeed71-9864-45d3-9a7d-2fcaf44c7d31",
                  "category": "DEPOSIT_INTEREST",
                  "role": "DENOMINATOR",
                  "date": "2026-11-25",
                  "amount": 1500000,
                  "currency": "VND",
                  "amountVnd": 1500000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": null
                }
              ],
              "notEvaluatedReason": "INDICATOR_PARTIAL"
            },
            {
              "ruleId": "LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS",
              "status": "NOT_EVALUATED",
              "dependsOn": null,
              "observed": null,
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 50750000,
                "unit": "VND",
                "property": "due-window-days"
              },
              "evidence": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "b740b482-947d-4c3b-9f69-3bcfeb60e142",
                  "category": "BANK_ACCOUNT",
                  "role": "CASH_ACCOUNT",
                  "date": "2026-11-24",
                  "amount": 20000,
                  "currency": "USD",
                  "amountVnd": null,
                  "cadence": null,
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "ASSET",
                  "sourceId": "333980ae-ef8f-4545-b0dc-a3001110c92d",
                  "category": "CASH",
                  "role": "CASH_ACCOUNT",
                  "date": "2026-11-25",
                  "amount": 148000000,
                  "currency": "VND",
                  "amountVnd": 148000000,
                  "cadence": null,
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "LIABILITY",
                  "sourceId": "06de4a20-b5e5-46f5-88ad-e6bef1666a6f",
                  "category": "CREDIT_CARD_BALANCE",
                  "role": "MATURITY_DUE",
                  "date": "2026-11-30",
                  "amount": 32000000,
                  "currency": "VND",
                  "amountVnd": 32000000,
                  "cadence": null,
                  "monthlyEquivalentVnd": null
                },
                {
                  "sourceType": "LIABILITY",
                  "sourceId": "d6818358-a3e9-4bae-83e7-4b73b3dd2676",
                  "category": "BANK_LOAN",
                  "role": "PAYMENT_DUE",
                  "date": "2026-12-20",
                  "amount": 18750000,
                  "currency": "VND",
                  "amountVnd": 18750000,
                  "cadence": "MONTHLY",
                  "monthlyEquivalentVnd": null
                }
              ],
              "notEvaluatedReason": "MISSING_EXCHANGE_RATE"
            },
            {
              "ruleId": "INCOME_CONCENTRATION",
              "status": "NOT_EVALUATED",
              "dependsOn": null,
              "observed": null,
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 0.6,
                "unit": "FRACTION",
                "property": "max-income-source-share"
              },
              "evidence": [
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "be0a294d-8114-46b2-908a-230450f09508",
                  "category": "DIVIDEND",
                  "role": "INCOME",
                  "date": "2026-11-15",
                  "amount": 150,
                  "currency": "USD",
                  "amountVnd": null,
                  "cadence": "QUARTERLY",
                  "monthlyEquivalentVnd": null
                }
              ],
              "notEvaluatedReason": "MISSING_EXCHANGE_RATE"
            }
          ]
        },
        "a user with no record yet": {
          "assumptions": {
            "asOfDate": "2026-11-27",
            "timeZone": "Asia/Ho_Chi_Minh",
            "month": "2026-11",
            "monthFrom": "2026-11-01",
            "monthTo": "2026-11-30",
            "forecastHorizon": {
              "from": "2026-12-01",
              "to": "2027-02-28"
            },
            "obligationWindow": {
              "from": "2026-11-27",
              "to": "2026-12-27"
            },
            "liquidAssetCategories": [
              "CASH",
              "BANK_ACCOUNT",
              "TERM_DEPOSIT"
            ],
            "cashAccountCategories": [
              "CASH",
              "BANK_ACCOUNT"
            ],
            "essentialCategories": [
              "LIVING_COSTS",
              "HOUSING",
              "HEALTHCARE",
              "INSURANCE",
              "TAX_AND_FEES",
              "DEBT_PRINCIPAL_PAYMENT",
              "INTEREST_PAYMENT"
            ],
            "debtPaymentCategories": [
              "DEBT_PRINCIPAL_PAYMENT",
              "INTEREST_PAYMENT"
            ],
            "exchangeRate": null
          },
          "thresholds": {
            "reserveOkMinMonths": 6,
            "minReserveMonths": 3,
            "debtBurdenOkMax": 0.25,
            "maxDebtPaymentBurden": 0.35,
            "passiveIncomeHighMin": 0.5,
            "passiveIncomeMediumMin": 0.2,
            "essentialShareOkMax": 0.7,
            "essentialShareWatchMax": 0.8,
            "dueWindowDays": 30,
            "maxIncomeSourceShare": 0.6
          },
          "indicators": [
            {
              "indicatorId": "EMERGENCY_RESERVE_MONTHS",
              "availability": "UNAVAILABLE",
              "value": null,
              "unit": "MONTHS",
              "band": null,
              "bandNotDeterminedReason": "INDICATOR_UNAVAILABLE",
              "unavailableReason": "NO_LIQUID_ASSETS",
              "partialReason": null,
              "calculation": {
                "formula": "LIQUID_ASSETS_OVER_MONTHLY_RECURRING_ESSENTIAL_EXPENSE",
                "numeratorVnd": null,
                "denominatorVnd": null,
                "referenceVnd": null,
                "observedOn": null,
                "sources": []
              }
            },
            {
              "indicatorId": "DEBT_PAYMENT_BURDEN",
              "availability": "UNAVAILABLE",
              "value": null,
              "unit": "FRACTION",
              "band": null,
              "bandNotDeterminedReason": "INDICATOR_UNAVAILABLE",
              "unavailableReason": "NO_INCOME",
              "partialReason": null,
              "calculation": {
                "formula": "DEBT_PAYMENTS_OVER_INCOME",
                "numeratorVnd": null,
                "denominatorVnd": null,
                "referenceVnd": null,
                "observedOn": null,
                "sources": []
              }
            },
            {
              "indicatorId": "FORECAST_MINIMUM_CASH_BALANCE",
              "availability": "UNAVAILABLE",
              "value": null,
              "unit": "VND",
              "band": null,
              "bandNotDeterminedReason": "INDICATOR_UNAVAILABLE",
              "unavailableReason": "NO_CASH_ACCOUNTS",
              "partialReason": null,
              "calculation": {
                "formula": "LOWEST_PROJECTED_CASH_BALANCE",
                "numeratorVnd": null,
                "denominatorVnd": null,
                "referenceVnd": null,
                "observedOn": null,
                "sources": []
              }
            },
            {
              "indicatorId": "PASSIVE_INCOME_SHARE",
              "availability": "UNAVAILABLE",
              "value": null,
              "unit": "FRACTION",
              "band": null,
              "bandNotDeterminedReason": "INDICATOR_UNAVAILABLE",
              "unavailableReason": "NO_INCOME",
              "partialReason": null,
              "calculation": {
                "formula": "ASSET_LINKED_INCOME_OVER_INCOME",
                "numeratorVnd": null,
                "denominatorVnd": null,
                "referenceVnd": null,
                "observedOn": null,
                "sources": []
              }
            },
            {
              "indicatorId": "ESSENTIAL_EXPENSE_SHARE",
              "availability": "UNAVAILABLE",
              "value": null,
              "unit": "FRACTION",
              "band": null,
              "bandNotDeterminedReason": "INDICATOR_UNAVAILABLE",
              "unavailableReason": "NO_EXPENSES",
              "partialReason": null,
              "calculation": {
                "formula": "ESSENTIAL_EXPENSE_OVER_EXPENSE",
                "numeratorVnd": null,
                "denominatorVnd": null,
                "referenceVnd": null,
                "observedOn": null,
                "sources": []
              }
            }
          ],
          "rules": [
            {
              "ruleId": "SPENDING_EXCEEDS_INCOME",
              "status": "NOT_EVALUATED",
              "dependsOn": null,
              "observed": null,
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 0,
                "unit": "VND",
                "property": null
              },
              "evidence": [],
              "notEvaluatedReason": "NO_CASH_FLOW_IN_MONTH"
            },
            {
              "ruleId": "FORECAST_CASH_NEGATIVE",
              "status": "NOT_EVALUATED",
              "dependsOn": "FORECAST_MINIMUM_CASH_BALANCE",
              "observed": null,
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 0,
                "unit": "VND",
                "property": null
              },
              "evidence": [],
              "notEvaluatedReason": "INDICATOR_UNAVAILABLE"
            },
            {
              "ruleId": "RESERVE_BELOW_REFERENCE",
              "status": "NOT_EVALUATED",
              "dependsOn": "EMERGENCY_RESERVE_MONTHS",
              "observed": null,
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 3,
                "unit": "MONTHS",
                "property": "min-reserve-months"
              },
              "evidence": [],
              "notEvaluatedReason": "INDICATOR_UNAVAILABLE"
            },
            {
              "ruleId": "HIGH_DEBT_PAYMENT_BURDEN",
              "status": "NOT_EVALUATED",
              "dependsOn": "DEBT_PAYMENT_BURDEN",
              "observed": null,
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 0.35,
                "unit": "FRACTION",
                "property": "max-debt-payment-burden"
              },
              "evidence": [],
              "notEvaluatedReason": "INDICATOR_UNAVAILABLE"
            },
            {
              "ruleId": "LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS",
              "status": "NOT_EVALUATED",
              "dependsOn": null,
              "observed": null,
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 0,
                "unit": "VND",
                "property": "due-window-days"
              },
              "evidence": [],
              "notEvaluatedReason": "NO_CASH_ACCOUNTS"
            },
            {
              "ruleId": "INCOME_CONCENTRATION",
              "status": "NOT_EVALUATED",
              "dependsOn": null,
              "observed": null,
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 0.6,
                "unit": "FRACTION",
                "property": "max-income-source-share"
              },
              "evidence": [],
              "notEvaluatedReason": "NO_INCOME"
            }
          ]
        }
      }
    },
    "400": {
      "contentType": "application/problem+json",
      "examples": {
        "month not in the form YYYY-MM": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Request validation failed.",
          "instance": "/api/v1/financial-health",
          "correlationId": "3c8e1f52-7a04-4b9d-9e61-d2a75b0c4f18",
          "errors": [
            {
              "field": "month",
              "message": "must be a calendar month in the form YYYY-MM"
            }
          ]
        }
      }
    }
  },
  "GET /api/v1/cash-flow-reports/monthly": {
    "200": {
      "contentType": "application/json",
      "examples": {
        "September 2026 after declaring 1 USD = 25,100 VND": {
          "month": "2026-09",
          "from": "2026-09-01",
          "to": "2026-09-30",
          "currency": "VND",
          "exchangeRate": {
            "usdToVndRate": 25100,
            "effectiveDate": "2026-09-12"
          },
          "complete": true,
          "totals": {
            "income": 43765000,
            "expense": 20020000,
            "net": 23745000
          },
          "unconverted": {
            "occurrenceCount": 0,
            "income": 0,
            "expense": 0
          },
          "incomeComposition": [
            {
              "category": "SALARY",
              "amount": 40000000,
              "sharePercent": 91.4,
              "occurrenceCount": 1,
              "partial": false
            },
            {
              "category": "DIVIDEND",
              "amount": 3765000,
              "sharePercent": 8.6,
              "occurrenceCount": 1,
              "partial": false
            }
          ],
          "expenseComposition": [
            {
              "category": "HOUSING",
              "amount": 15000000,
              "sharePercent": 74.9,
              "occurrenceCount": 1,
              "partial": false
            },
            {
              "category": "LIVING_COSTS",
              "amount": 5020000,
              "sharePercent": 25.1,
              "occurrenceCount": 1,
              "partial": false
            }
          ],
          "passiveIncome": {
            "total": 0,
            "sharePercentOfIncome": 0,
            "byAsset": [],
            "unassigned": {
              "amount": 3765000,
              "occurrenceCount": 1,
              "partial": false
            }
          },
          "occurrences": [
            {
              "sourceEntryId": "2e7c9a41-5b3d-4f86-a0c2-8d1e6b9f3a57",
              "occurrenceDate": "2026-09-01",
              "sequence": 1,
              "shiftedToMonthEnd": false,
              "entryType": "EXPENSE",
              "category": "HOUSING",
              "recurrence": null,
              "linkedAssetId": null,
              "notes": "Tiền nhà",
              "originalAmount": 15000000,
              "originalCurrency": "VND",
              "amount": 15000000
            },
            {
              "sourceEntryId": "8f14b6d2-3a9e-4c71-b5d8-0e2a7c4f9b13",
              "occurrenceDate": "2026-09-05",
              "sequence": 1,
              "shiftedToMonthEnd": false,
              "entryType": "INCOME",
              "category": "SALARY",
              "recurrence": null,
              "linkedAssetId": null,
              "notes": "Lương",
              "originalAmount": 40000000,
              "originalCurrency": "VND",
              "amount": 40000000
            },
            {
              "sourceEntryId": "c3a85e17-9d2b-4f40-8e6a-5b1f0d7c2e94",
              "occurrenceDate": "2026-09-10",
              "sequence": 1,
              "shiftedToMonthEnd": false,
              "entryType": "EXPENSE",
              "category": "LIVING_COSTS",
              "recurrence": null,
              "linkedAssetId": null,
              "notes": "Phần mềm làm việc",
              "originalAmount": 200,
              "originalCurrency": "USD",
              "amount": 5020000
            },
            {
              "sourceEntryId": "5d9e2f73-1c6a-4b85-9f30-a7e4c8b1d026",
              "occurrenceDate": "2026-09-30",
              "sequence": 1,
              "shiftedToMonthEnd": false,
              "entryType": "INCOME",
              "category": "DIVIDEND",
              "recurrence": null,
              "linkedAssetId": null,
              "notes": "Cổ tức ETF Mỹ",
              "originalAmount": 150,
              "originalCurrency": "USD",
              "amount": 3765000
            }
          ]
        },
        "the same month before any rate is declared": {
          "month": "2026-09",
          "from": "2026-09-01",
          "to": "2026-09-30",
          "currency": "VND",
          "exchangeRate": null,
          "complete": false,
          "totals": {
            "income": 40000000,
            "expense": 15000000,
            "net": 25000000
          },
          "unconverted": {
            "occurrenceCount": 2,
            "income": 150,
            "expense": 200
          },
          "incomeComposition": [
            {
              "category": "SALARY",
              "amount": 40000000,
              "sharePercent": 100,
              "occurrenceCount": 1,
              "partial": false
            },
            {
              "category": "DIVIDEND",
              "amount": 0,
              "sharePercent": 0,
              "occurrenceCount": 1,
              "partial": true
            }
          ],
          "expenseComposition": [
            {
              "category": "HOUSING",
              "amount": 15000000,
              "sharePercent": 100,
              "occurrenceCount": 1,
              "partial": false
            },
            {
              "category": "LIVING_COSTS",
              "amount": 0,
              "sharePercent": 0,
              "occurrenceCount": 1,
              "partial": true
            }
          ],
          "passiveIncome": {
            "total": 0,
            "sharePercentOfIncome": 0,
            "byAsset": [],
            "unassigned": {
              "amount": 0,
              "occurrenceCount": 1,
              "partial": true
            }
          },
          "occurrences": [
            {
              "sourceEntryId": "2e7c9a41-5b3d-4f86-a0c2-8d1e6b9f3a57",
              "occurrenceDate": "2026-09-01",
              "sequence": 1,
              "shiftedToMonthEnd": false,
              "entryType": "EXPENSE",
              "category": "HOUSING",
              "recurrence": null,
              "linkedAssetId": null,
              "notes": "Tiền nhà",
              "originalAmount": 15000000,
              "originalCurrency": "VND",
              "amount": 15000000
            },
            {
              "sourceEntryId": "8f14b6d2-3a9e-4c71-b5d8-0e2a7c4f9b13",
              "occurrenceDate": "2026-09-05",
              "sequence": 1,
              "shiftedToMonthEnd": false,
              "entryType": "INCOME",
              "category": "SALARY",
              "recurrence": null,
              "linkedAssetId": null,
              "notes": "Lương",
              "originalAmount": 40000000,
              "originalCurrency": "VND",
              "amount": 40000000
            },
            {
              "sourceEntryId": "c3a85e17-9d2b-4f40-8e6a-5b1f0d7c2e94",
              "occurrenceDate": "2026-09-10",
              "sequence": 1,
              "shiftedToMonthEnd": false,
              "entryType": "EXPENSE",
              "category": "LIVING_COSTS",
              "recurrence": null,
              "linkedAssetId": null,
              "notes": "Phần mềm làm việc",
              "originalAmount": 200,
              "originalCurrency": "USD",
              "amount": null
            },
            {
              "sourceEntryId": "5d9e2f73-1c6a-4b85-9f30-a7e4c8b1d026",
              "occurrenceDate": "2026-09-30",
              "sequence": 1,
              "shiftedToMonthEnd": false,
              "entryType": "INCOME",
              "category": "DIVIDEND",
              "recurrence": null,
              "linkedAssetId": null,
              "notes": "Cổ tức ETF Mỹ",
              "originalAmount": 150,
              "originalCurrency": "USD",
              "amount": null
            }
          ]
        },
        "a month with no occurrence": {
          "month": "2025-06",
          "from": "2025-06-01",
          "to": "2025-06-30",
          "currency": "VND",
          "exchangeRate": {
            "usdToVndRate": 25100,
            "effectiveDate": "2026-09-12"
          },
          "complete": true,
          "totals": {
            "income": 0,
            "expense": 0,
            "net": 0
          },
          "unconverted": {
            "occurrenceCount": 0,
            "income": 0,
            "expense": 0
          },
          "incomeComposition": [],
          "expenseComposition": [],
          "passiveIncome": {
            "total": 0,
            "sharePercentOfIncome": null,
            "byAsset": [],
            "unassigned": {
              "amount": 0,
              "occurrenceCount": 0,
              "partial": false
            }
          },
          "occurrences": []
        }
      }
    },
    "400": {
      "contentType": "application/problem+json",
      "examples": {
        "month not in the form YYYY-MM": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Request validation failed.",
          "instance": "/api/v1/cash-flow-reports/monthly",
          "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
          "errors": [
            {
              "field": "month",
              "message": "must be a calendar month in the form YYYY-MM"
            }
          ]
        }
      }
    }
  },
  "GET /api/v1/cash-flow-occurrences": {
    "200": {
      "contentType": "application/json",
      "examples": {
        "a window with no occurrence": [],
        "February 2026: a salary anchored on the 31st and a quarterly fee anchored on the 30th": [
          {
            "sourceEntryId": "5c0e2b7a-91d4-4f3b-8a6e-2d7f1c9b4e30",
            "occurrenceDate": "2026-02-28",
            "sequence": 2,
            "shiftedToMonthEnd": true,
            "entryType": "EXPENSE",
            "category": "EDUCATION",
            "amount": 12500000,
            "currency": "VND",
            "recurrence": "QUARTERLY"
          },
          {
            "sourceEntryId": "9b4d6f12-7e3a-4c58-b1d9-0a2e5c7f8d61",
            "occurrenceDate": "2026-02-28",
            "sequence": 2,
            "shiftedToMonthEnd": true,
            "entryType": "INCOME",
            "category": "SALARY",
            "amount": 45000000,
            "currency": "VND",
            "recurrence": "MONTHLY"
          }
        ]
      }
    },
    "400": {
      "contentType": "application/problem+json",
      "examples": {
        "to before from": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Request validation failed.",
          "instance": "/api/v1/cash-flow-occurrences",
          "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
          "errors": [
            {
              "field": "to",
              "message": "must not be before from"
            }
          ]
        },
        "from not a date and to missing": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Request validation failed.",
          "instance": "/api/v1/cash-flow-occurrences",
          "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
          "errors": [
            {
              "field": "from",
              "message": "must be a calendar date in the form YYYY-MM-DD"
            },
            {
              "field": "to",
              "message": "must be present"
            }
          ]
        }
      }
    }
  },
  "GET /api/v1/cash-flow-occurrences/preview": {
    "200": {
      "contentType": "application/json",
      "examples": {
        "monthly on the 31st from 31 January 2026, three occurrences": {
          "occurrences": [
            {
              "occurrenceDate": "2026-01-31",
              "sequence": 1,
              "shiftedToMonthEnd": false
            },
            {
              "occurrenceDate": "2026-02-28",
              "sequence": 2,
              "shiftedToMonthEnd": true
            },
            {
              "occurrenceDate": "2026-03-31",
              "sequence": 3,
              "shiftedToMonthEnd": false
            }
          ],
          "continues": true
        }
      }
    },
    "400": {
      "contentType": "application/problem+json",
      "examples": {
        "end date before the effective date": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Request validation failed.",
          "instance": "/api/v1/cash-flow-occurrences/preview",
          "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
          "errors": [
            {
              "field": "endDate",
              "message": "must not be before the effective date"
            }
          ]
        }
      }
    }
  },
  "GET /api/v1/cash-flow-forecast": {
    "200": {
      "contentType": "application/json",
      "examples": {
        "a salary, a mortgage and a loan from family without a schedule": {
          "horizon": {
            "from": "2026-12-01",
            "to": "2027-02-28",
            "months": [
              "2026-12",
              "2027-01",
              "2027-02"
            ]
          },
          "openingBalance": {
            "amount": 85000000,
            "appliedOn": "2026-12-01",
            "sources": [
              {
                "sourceType": "ASSET",
                "sourceId": "3d7a51c2-8f04-4b6e-9a21-c5e0f8b2d419",
                "category": "BANK_ACCOUNT",
                "valuationDate": "2026-11-20",
                "amount": 85000000,
                "currency": "VND",
                "amountVnd": 85000000
              }
            ]
          },
          "months": [
            {
              "month": "2026-12",
              "income": 45000000,
              "expense": 18500000,
              "net": 26500000,
              "openingBalance": 85000000,
              "closingBalance": 111500000,
              "lowestBalance": 85000000,
              "lowestBalanceDate": "2026-12-01",
              "days": [
                {
                  "date": "2026-12-05",
                  "net": 45000000,
                  "closingBalance": 130000000
                },
                {
                  "date": "2026-12-15",
                  "net": -18500000,
                  "closingBalance": 111500000
                }
              ],
              "partial": false,
              "items": [
                {
                  "date": "2026-12-05",
                  "direction": "INCOME",
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "9b4d6f12-7e3a-4c58-b1d9-0a2e5c7f8d61",
                  "category": "SALARY",
                  "amount": 45000000,
                  "currency": "VND",
                  "amountVnd": 45000000,
                  "cadence": "MONTHLY",
                  "sequence": 12,
                  "shiftedToMonthEnd": false
                },
                {
                  "date": "2026-12-15",
                  "direction": "EXPENSE",
                  "sourceType": "LIABILITY",
                  "sourceId": "8e2f4a90-1c37-4d5b-b6a8-0f9d3e7c2b14",
                  "category": "BANK_LOAN",
                  "amount": 18500000,
                  "currency": "VND",
                  "amountVnd": 18500000,
                  "cadence": "MONTHLY",
                  "sequence": 1,
                  "shiftedToMonthEnd": false
                }
              ]
            },
            {
              "month": "2027-01",
              "income": 45000000,
              "expense": 18500000,
              "net": 26500000,
              "openingBalance": 111500000,
              "closingBalance": 138000000,
              "lowestBalance": 111500000,
              "lowestBalanceDate": "2027-01-01",
              "days": [
                {
                  "date": "2027-01-05",
                  "net": 45000000,
                  "closingBalance": 156500000
                },
                {
                  "date": "2027-01-15",
                  "net": -18500000,
                  "closingBalance": 138000000
                }
              ],
              "partial": true,
              "items": [
                {
                  "date": "2027-01-05",
                  "direction": "INCOME",
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "9b4d6f12-7e3a-4c58-b1d9-0a2e5c7f8d61",
                  "category": "SALARY",
                  "amount": 45000000,
                  "currency": "VND",
                  "amountVnd": 45000000,
                  "cadence": "MONTHLY",
                  "sequence": 13,
                  "shiftedToMonthEnd": false
                },
                {
                  "date": "2027-01-15",
                  "direction": "EXPENSE",
                  "sourceType": "LIABILITY",
                  "sourceId": "8e2f4a90-1c37-4d5b-b6a8-0f9d3e7c2b14",
                  "category": "BANK_LOAN",
                  "amount": 18500000,
                  "currency": "VND",
                  "amountVnd": 18500000,
                  "cadence": "MONTHLY",
                  "sequence": 2,
                  "shiftedToMonthEnd": false
                }
              ]
            },
            {
              "month": "2027-02",
              "income": 45000000,
              "expense": 18500000,
              "net": 26500000,
              "openingBalance": 138000000,
              "closingBalance": 164500000,
              "lowestBalance": 138000000,
              "lowestBalanceDate": "2027-02-01",
              "days": [
                {
                  "date": "2027-02-05",
                  "net": 45000000,
                  "closingBalance": 183000000
                },
                {
                  "date": "2027-02-15",
                  "net": -18500000,
                  "closingBalance": 164500000
                }
              ],
              "partial": false,
              "items": [
                {
                  "date": "2027-02-05",
                  "direction": "INCOME",
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "9b4d6f12-7e3a-4c58-b1d9-0a2e5c7f8d61",
                  "category": "SALARY",
                  "amount": 45000000,
                  "currency": "VND",
                  "amountVnd": 45000000,
                  "cadence": "MONTHLY",
                  "sequence": 14,
                  "shiftedToMonthEnd": false
                },
                {
                  "date": "2027-02-15",
                  "direction": "EXPENSE",
                  "sourceType": "LIABILITY",
                  "sourceId": "8e2f4a90-1c37-4d5b-b6a8-0f9d3e7c2b14",
                  "category": "BANK_LOAN",
                  "amount": 18500000,
                  "currency": "VND",
                  "amountVnd": 18500000,
                  "cadence": "MONTHLY",
                  "sequence": 3,
                  "shiftedToMonthEnd": false
                }
              ]
            }
          ],
          "minimumBalance": {
            "date": "2026-12-01",
            "month": "2026-12",
            "amount": 85000000,
            "negative": false,
            "referenceThreshold": 18500000,
            "status": "ADEQUATE"
          },
          "excludedSources": [
            {
              "sourceType": "LIABILITY",
              "sourceId": "c41b7e2d-6a95-4f08-8d3c-27e1b9f05a6e",
              "reason": "NO_PAYMENT_SCHEDULE",
              "affectedMonths": [
                "2027-01"
              ],
              "linkedEntryIds": []
            }
          ],
          "partial": true,
          "assumptions": {
            "asOfDate": "2026-11-22",
            "timeZone": "Asia/Ho_Chi_Minh",
            "currency": "VND",
            "exchangeRate": {
              "usdToVndRate": 25100,
              "effectiveDate": "2026-09-12"
            },
            "openingBalanceCategories": [
              "BANK_ACCOUNT",
              "CASH"
            ],
            "notProjected": {
              "from": "2026-11-23",
              "to": "2026-11-30"
            }
          }
        }
      }
    },
    "400": {
      "contentType": "application/problem+json",
      "examples": {
        "the current month": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Request validation failed.",
          "instance": "/api/v1/cash-flow-forecast",
          "correlationId": "b7f4c21a-9e03-4d55-8a16-2cf09b4d7e83",
          "errors": [
            {
              "field": "from",
              "message": "must not be before the month after today"
            }
          ]
        }
      }
    }
  },
  "GET /api/v1/assets/{assetId}/deletion-impact": {
    "200": {
      "contentType": "application/json",
      "examples": {
        "Apartment pledged for a mortgage and rented out": {
          "recordType": "ASSET",
          "recordId": "3f6b2a10-8c4d-4e5f-9a1b-2c3d4e5f6a7b",
          "confirmationRequired": true,
          "linkedEffects": [
            {
              "recordType": "ASSET_VALUATION",
              "effect": "DELETED",
              "field": null,
              "count": 3,
              "records": []
            },
            {
              "recordType": "LIABILITY",
              "effect": "UNLINKED",
              "field": "collateralAssetId",
              "count": 1,
              "records": [
                {
                  "id": "9d1e7c42-5b6a-4f3e-8d2c-1b0a9f8e7d6c",
                  "label": "Vay mua nhà Vietcombank",
                  "category": "BANK_LOAN"
                }
              ]
            },
            {
              "recordType": "CASH_FLOW_ENTRY",
              "effect": "UNLINKED",
              "field": "linkedAssetId",
              "count": 1,
              "records": [
                {
                  "id": "c2a4e6f8-1b3d-4f5a-8c7e-9d0b2a4c6e8f",
                  "label": "Cho thuê căn hộ Thảo Điền",
                  "category": "RENTAL_INCOME"
                }
              ]
            }
          ],
          "derivedEffects": []
        }
      }
    }
  },
  "GET /api/v1/advisor-report": {
    "200": {
      "contentType": "application/json",
      "examples": {
        "the design #90 baseline: eight findings need attention, eight suggestions": {
          "asOfDate": "2026-11-29",
          "timeZone": "Asia/Ho_Chi_Minh",
          "month": "2026-11",
          "disclaimer": "This report is informational, based on the data you entered and the system's reference thresholds; it is not financial advice and does not guarantee any outcome.",
          "priorityMarkerCount": 3,
          "sources": [
            {
              "source": "WEALTH_SNAPSHOT",
              "route": "/api/v1/wealth-snapshot/insights",
              "findingCount": 6
            },
            {
              "source": "FINANCIAL_HEALTH",
              "route": "/api/v1/financial-health?month=2026-11",
              "findingCount": 6
            },
            {
              "source": "GOAL_PROJECTION",
              "route": "/api/v1/goal-projections",
              "findingCount": 6
            }
          ],
          "unevaluated": {
            "count": 3,
            "findings": [
              {
                "findingId": "GOAL_PROJECTION:GOAL_CONTRIBUTION_COVERAGE:b3287817-27c1-4cd4-a761-db2f4ead1820",
                "source": "GOAL_PROJECTION",
                "ruleId": "GOAL_CONTRIBUTION_COVERAGE",
                "status": "NOT_EVALUATED",
                "tier": null,
                "actionFamily": null,
                "observed": null,
                "threshold": {
                  "comparison": "LESS_THAN",
                  "value": 100,
                  "unit": "PERCENT",
                  "property": "rikkaus.goals.projection.on-track-min-coverage-percent"
                },
                "affectedRecords": [
                  {
                    "sourceType": "GOAL",
                    "sourceId": "b3287817-27c1-4cd4-a761-db2f4ead1820",
                    "name": "Quỹ cưới",
                    "route": "/api/v1/goals/b3287817-27c1-4cd4-a761-db2f4ead1820"
                  }
                ],
                "dueDate": "2026-10-31",
                "relativeDeviation": null,
                "noteId": "USER_ASSUMED_RETURN",
                "reason": "TARGET_DATE_PASSED"
              },
              {
                "findingId": "GOAL_PROJECTION:GOAL_CONTRIBUTION_COVERAGE:f4b9263f-fd76-4c4a-af9d-110937e4a77a",
                "source": "GOAL_PROJECTION",
                "ruleId": "GOAL_CONTRIBUTION_COVERAGE",
                "status": "NOT_EVALUATED",
                "tier": null,
                "actionFamily": null,
                "observed": null,
                "threshold": {
                  "comparison": "LESS_THAN",
                  "value": 100,
                  "unit": "PERCENT",
                  "property": "rikkaus.goals.projection.on-track-min-coverage-percent"
                },
                "affectedRecords": [
                  {
                    "sourceType": "GOAL",
                    "sourceId": "f4b9263f-fd76-4c4a-af9d-110937e4a77a",
                    "name": "Du lịch Nhật Bản cuối năm",
                    "route": "/api/v1/goals/f4b9263f-fd76-4c4a-af9d-110937e4a77a"
                  }
                ],
                "dueDate": "2026-11-30",
                "relativeDeviation": null,
                "noteId": "USER_ASSUMED_RETURN",
                "reason": "NO_CONTRIBUTION_MONTH"
              },
              {
                "findingId": "GOAL_PROJECTION:GOAL_CONTRIBUTION_COVERAGE:1ee97f51-6fdc-4c91-9089-9048178011a6",
                "source": "GOAL_PROJECTION",
                "ruleId": "GOAL_CONTRIBUTION_COVERAGE",
                "status": "NOT_EVALUATED",
                "tier": null,
                "actionFamily": null,
                "observed": null,
                "threshold": {
                  "comparison": "LESS_THAN",
                  "value": 100,
                  "unit": "PERCENT",
                  "property": "rikkaus.goals.projection.on-track-min-coverage-percent"
                },
                "affectedRecords": [
                  {
                    "sourceType": "GOAL",
                    "sourceId": "1ee97f51-6fdc-4c91-9089-9048178011a6",
                    "name": "Quỹ hưu trí",
                    "route": "/api/v1/goals/1ee97f51-6fdc-4c91-9089-9048178011a6"
                  }
                ],
                "dueDate": "2046-12-31",
                "relativeDeviation": null,
                "noteId": "USER_ASSUMED_RETURN",
                "reason": "PLANNED_MONTHLY_CONTRIBUTION_MISSING"
              }
            ]
          },
          "positive": [
            {
              "findingId": "WEALTH_SNAPSHOT:DEBT_TO_ASSET_RATIO",
              "source": "WEALTH_SNAPSHOT",
              "ruleId": "DEBT_TO_ASSET_RATIO",
              "status": "OK",
              "tier": null,
              "actionFamily": null,
              "observed": {
                "value": 0.127645,
                "unit": "FRACTION",
                "subject": null,
                "date": null,
                "numeratorVnd": 1532000000,
                "denominatorVnd": 12002000000
              },
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 0.4,
                "unit": "FRACTION",
                "property": "rikkaus.snapshot.insights.max-debt-to-asset-ratio"
              },
              "affectedRecords": [
                {
                  "sourceType": "LIABILITY",
                  "sourceId": "91189a8c-fb66-4385-ae3a-ad1304326463",
                  "name": "Khoản vay mua căn hộ",
                  "route": "/api/v1/liabilities/91189a8c-fb66-4385-ae3a-ad1304326463"
                },
                {
                  "sourceType": "LIABILITY",
                  "sourceId": "ae3565c9-c077-44e2-99b9-c9b75c6aa873",
                  "name": "Thẻ tín dụng",
                  "route": "/api/v1/liabilities/ae3565c9-c077-44e2-99b9-c9b75c6aa873"
                }
              ],
              "dueDate": null,
              "relativeDeviation": 0.680888,
              "noteId": "MANUAL_ENTRY_NOT_RECONCILED",
              "reason": null
            },
            {
              "findingId": "WEALTH_SNAPSHOT:LOW_LIQUIDITY_SHARE",
              "source": "WEALTH_SNAPSHOT",
              "ruleId": "LOW_LIQUIDITY_SHARE",
              "status": "OK",
              "tier": null,
              "actionFamily": null,
              "observed": {
                "value": 0.250125,
                "unit": "FRACTION",
                "subject": null,
                "date": null,
                "numeratorVnd": 3002000000,
                "denominatorVnd": 12002000000
              },
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 0.2,
                "unit": "FRACTION",
                "property": "rikkaus.snapshot.insights.min-liquid-share"
              },
              "affectedRecords": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "1cfa2960-3f09-40fa-81ac-c071bfd31da4",
                  "name": "Danh mục cổ phiếu niêm yết",
                  "route": "/api/v1/assets/1cfa2960-3f09-40fa-81ac-c071bfd31da4"
                },
                {
                  "sourceType": "ASSET",
                  "sourceId": "a1185672-3c42-4727-a637-7d880736b8bb",
                  "name": "Tài khoản USD",
                  "route": "/api/v1/assets/a1185672-3c42-4727-a637-7d880736b8bb"
                },
                {
                  "sourceType": "ASSET",
                  "sourceId": "92ac29df-2140-42b1-b26d-fc17333a6ad7",
                  "name": "Tiền mặt dự phòng",
                  "route": "/api/v1/assets/92ac29df-2140-42b1-b26d-fc17333a6ad7"
                }
              ],
              "dueDate": null,
              "relativeDeviation": 0.250625,
              "noteId": "USER_DECLARED_EXCHANGE_RATE",
              "reason": null
            },
            {
              "findingId": "FINANCIAL_HEALTH:SPENDING_EXCEEDS_INCOME",
              "source": "FINANCIAL_HEALTH",
              "ruleId": "SPENDING_EXCEEDS_INCOME",
              "status": "OK",
              "tier": null,
              "actionFamily": null,
              "observed": {
                "value": 88000000,
                "unit": "VND",
                "subject": null,
                "date": null,
                "numeratorVnd": null,
                "denominatorVnd": null
              },
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 0,
                "unit": "VND",
                "property": null
              },
              "affectedRecords": [
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "072f00d6-d55d-4b5f-8277-93f33027a9ea",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/072f00d6-d55d-4b5f-8277-93f33027a9ea"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "36272ff1-7d9b-4807-a7d5-7712744dc192",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/36272ff1-7d9b-4807-a7d5-7712744dc192"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "a9fbbc6b-f2fc-4cef-98a9-a398704f5bcb",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/a9fbbc6b-f2fc-4cef-98a9-a398704f5bcb"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "dd93c053-2860-493a-9513-dde6838b5020",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/dd93c053-2860-493a-9513-dde6838b5020"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "4296f892-5a5a-40ca-8843-1def1f72a48c",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/4296f892-5a5a-40ca-8843-1def1f72a48c"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "27dd2dad-0368-4767-86fc-2b8cbb707493",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/27dd2dad-0368-4767-86fc-2b8cbb707493"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "16fa76ec-d428-4d45-be39-e1cc116b8fb3",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/16fa76ec-d428-4d45-be39-e1cc116b8fb3"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "e1d96af4-1581-4416-b1f6-ac6a305af90d",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/e1d96af4-1581-4416-b1f6-ac6a305af90d"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "88925c32-aa59-42e5-b5ce-57e39840c14b",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/88925c32-aa59-42e5-b5ce-57e39840c14b"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "02a0b8f8-31d9-4335-8426-d4ddf0567b40",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/02a0b8f8-31d9-4335-8426-d4ddf0567b40"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "1a77cfbd-8547-41ae-bc2c-d563b6221fe4",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/1a77cfbd-8547-41ae-bc2c-d563b6221fe4"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "a39d9258-7152-45cc-b922-672831f1d62f",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/a39d9258-7152-45cc-b922-672831f1d62f"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "c3467875-6004-4f4a-9fb4-d3f9abff1343",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/c3467875-6004-4f4a-9fb4-d3f9abff1343"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "d0f50708-785d-4221-87d0-f8c29fefcecd",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/d0f50708-785d-4221-87d0-f8c29fefcecd"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "842d2419-dce2-409c-b7b4-34a5bdf33dc3",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/842d2419-dce2-409c-b7b4-34a5bdf33dc3"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "47581a94-0ad3-44fb-a572-0b81f6f6a6cc",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/47581a94-0ad3-44fb-a572-0b81f6f6a6cc"
                }
              ],
              "dueDate": null,
              "relativeDeviation": null,
              "noteId": "USER_DECLARED_EXCHANGE_RATE",
              "reason": null
            },
            {
              "findingId": "FINANCIAL_HEALTH:FORECAST_CASH_NEGATIVE",
              "source": "FINANCIAL_HEALTH",
              "ruleId": "FORECAST_CASH_NEGATIVE",
              "status": "OK",
              "tier": null,
              "actionFamily": null,
              "observed": {
                "value": 626600000,
                "unit": "VND",
                "subject": null,
                "date": "2026-12-03",
                "numeratorVnd": null,
                "denominatorVnd": null
              },
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 0,
                "unit": "VND",
                "property": null
              },
              "affectedRecords": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "92ac29df-2140-42b1-b26d-fc17333a6ad7",
                  "name": null,
                  "route": "/api/v1/assets/92ac29df-2140-42b1-b26d-fc17333a6ad7"
                },
                {
                  "sourceType": "ASSET",
                  "sourceId": "a1185672-3c42-4727-a637-7d880736b8bb",
                  "name": null,
                  "route": "/api/v1/assets/a1185672-3c42-4727-a637-7d880736b8bb"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "072f00d6-d55d-4b5f-8277-93f33027a9ea",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/072f00d6-d55d-4b5f-8277-93f33027a9ea"
                }
              ],
              "dueDate": null,
              "relativeDeviation": null,
              "noteId": "FORECAST_FROM_ENTERED_SCHEDULES",
              "reason": null
            },
            {
              "findingId": "FINANCIAL_HEALTH:RESERVE_BELOW_REFERENCE",
              "source": "FINANCIAL_HEALTH",
              "ruleId": "RESERVE_BELOW_REFERENCE",
              "status": "OK",
              "tier": null,
              "actionFamily": null,
              "observed": {
                "value": 30,
                "unit": "MONTHS",
                "subject": null,
                "date": null,
                "numeratorVnd": 1850000000,
                "denominatorVnd": 61600000
              },
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 3,
                "unit": "MONTHS",
                "property": "rikkaus.cashflow.health.min-reserve-months"
              },
              "affectedRecords": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "a1185672-3c42-4727-a637-7d880736b8bb",
                  "name": null,
                  "route": "/api/v1/assets/a1185672-3c42-4727-a637-7d880736b8bb"
                },
                {
                  "sourceType": "ASSET",
                  "sourceId": "92ac29df-2140-42b1-b26d-fc17333a6ad7",
                  "name": null,
                  "route": "/api/v1/assets/92ac29df-2140-42b1-b26d-fc17333a6ad7"
                },
                {
                  "sourceType": "ASSET",
                  "sourceId": "2626a1ff-b0ec-48a6-b833-e606cc44e53d",
                  "name": null,
                  "route": "/api/v1/assets/2626a1ff-b0ec-48a6-b833-e606cc44e53d"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "02a0b8f8-31d9-4335-8426-d4ddf0567b40",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/02a0b8f8-31d9-4335-8426-d4ddf0567b40"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "072f00d6-d55d-4b5f-8277-93f33027a9ea",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/072f00d6-d55d-4b5f-8277-93f33027a9ea"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "a39d9258-7152-45cc-b922-672831f1d62f",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/a39d9258-7152-45cc-b922-672831f1d62f"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "c3467875-6004-4f4a-9fb4-d3f9abff1343",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/c3467875-6004-4f4a-9fb4-d3f9abff1343"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "d0f50708-785d-4221-87d0-f8c29fefcecd",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/d0f50708-785d-4221-87d0-f8c29fefcecd"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "e1d96af4-1581-4416-b1f6-ac6a305af90d",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/e1d96af4-1581-4416-b1f6-ac6a305af90d"
                }
              ],
              "dueDate": null,
              "relativeDeviation": 9,
              "noteId": "USER_DECLARED_EXCHANGE_RATE",
              "reason": null
            },
            {
              "findingId": "FINANCIAL_HEALTH:HIGH_DEBT_PAYMENT_BURDEN",
              "source": "FINANCIAL_HEALTH",
              "ruleId": "HIGH_DEBT_PAYMENT_BURDEN",
              "status": "OK",
              "tier": null,
              "actionFamily": null,
              "observed": {
                "value": 0.090278,
                "unit": "FRACTION",
                "subject": null,
                "date": null,
                "numeratorVnd": 16250000,
                "denominatorVnd": 180000000
              },
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 0.35,
                "unit": "FRACTION",
                "property": "rikkaus.cashflow.health.max-debt-payment-burden"
              },
              "affectedRecords": [
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "02a0b8f8-31d9-4335-8426-d4ddf0567b40",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/02a0b8f8-31d9-4335-8426-d4ddf0567b40"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "c3467875-6004-4f4a-9fb4-d3f9abff1343",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/c3467875-6004-4f4a-9fb4-d3f9abff1343"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "36272ff1-7d9b-4807-a7d5-7712744dc192",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/36272ff1-7d9b-4807-a7d5-7712744dc192"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "dd93c053-2860-493a-9513-dde6838b5020",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/dd93c053-2860-493a-9513-dde6838b5020"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "4296f892-5a5a-40ca-8843-1def1f72a48c",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/4296f892-5a5a-40ca-8843-1def1f72a48c"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "16fa76ec-d428-4d45-be39-e1cc116b8fb3",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/16fa76ec-d428-4d45-be39-e1cc116b8fb3"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "88925c32-aa59-42e5-b5ce-57e39840c14b",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/88925c32-aa59-42e5-b5ce-57e39840c14b"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "1a77cfbd-8547-41ae-bc2c-d563b6221fe4",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/1a77cfbd-8547-41ae-bc2c-d563b6221fe4"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "47581a94-0ad3-44fb-a572-0b81f6f6a6cc",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/47581a94-0ad3-44fb-a572-0b81f6f6a6cc"
                }
              ],
              "dueDate": null,
              "relativeDeviation": 0.742063,
              "noteId": "USER_DECLARED_EXCHANGE_RATE",
              "reason": null
            },
            {
              "findingId": "FINANCIAL_HEALTH:LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS",
              "source": "FINANCIAL_HEALTH",
              "ruleId": "LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS",
              "status": "OK",
              "tier": null,
              "actionFamily": null,
              "observed": {
                "value": 650000000,
                "unit": "VND",
                "subject": null,
                "date": null,
                "numeratorVnd": null,
                "denominatorVnd": null
              },
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 50750000,
                "unit": "VND",
                "property": "rikkaus.cashflow.health.due-window-days"
              },
              "affectedRecords": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "a1185672-3c42-4727-a637-7d880736b8bb",
                  "name": null,
                  "route": "/api/v1/assets/a1185672-3c42-4727-a637-7d880736b8bb"
                },
                {
                  "sourceType": "ASSET",
                  "sourceId": "92ac29df-2140-42b1-b26d-fc17333a6ad7",
                  "name": null,
                  "route": "/api/v1/assets/92ac29df-2140-42b1-b26d-fc17333a6ad7"
                },
                {
                  "sourceType": "LIABILITY",
                  "sourceId": "ae3565c9-c077-44e2-99b9-c9b75c6aa873",
                  "name": null,
                  "route": "/api/v1/liabilities/ae3565c9-c077-44e2-99b9-c9b75c6aa873"
                },
                {
                  "sourceType": "LIABILITY",
                  "sourceId": "91189a8c-fb66-4385-ae3a-ad1304326463",
                  "name": null,
                  "route": "/api/v1/liabilities/91189a8c-fb66-4385-ae3a-ad1304326463"
                }
              ],
              "dueDate": "2026-11-30",
              "relativeDeviation": 11.807882,
              "noteId": "USER_DECLARED_EXCHANGE_RATE",
              "reason": null
            },
            {
              "findingId": "GOAL_PROJECTION:GOAL_CONTRIBUTION_COVERAGE:10bd275c-9faa-4d66-af8c-e8729ae46955",
              "source": "GOAL_PROJECTION",
              "ruleId": "GOAL_CONTRIBUTION_COVERAGE",
              "status": "OK",
              "tier": null,
              "actionFamily": null,
              "observed": {
                "value": 110.4,
                "unit": "PERCENT",
                "subject": null,
                "date": null,
                "numeratorVnd": 10200000,
                "denominatorVnd": 9239000
              },
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 100,
                "unit": "PERCENT",
                "property": "rikkaus.goals.projection.on-track-min-coverage-percent"
              },
              "affectedRecords": [
                {
                  "sourceType": "GOAL",
                  "sourceId": "10bd275c-9faa-4d66-af8c-e8729ae46955",
                  "name": "Quỹ dự phòng 6 tháng",
                  "route": "/api/v1/goals/10bd275c-9faa-4d66-af8c-e8729ae46955"
                }
              ],
              "dueDate": "2027-11-30",
              "relativeDeviation": -0.104,
              "noteId": "USER_ASSUMED_RETURN",
              "reason": null
            }
          ],
          "attention": [
            {
              "findingId": "WEALTH_SNAPSHOT:CATEGORY_CONCENTRATION",
              "source": "WEALTH_SNAPSHOT",
              "ruleId": "CATEGORY_CONCENTRATION",
              "status": "ATTENTION",
              "tier": 3,
              "actionFamily": "REVIEW_ASSET_CONCENTRATION",
              "observed": {
                "value": 0.624896,
                "unit": "FRACTION",
                "subject": "REAL_ESTATE",
                "date": null,
                "numeratorVnd": 7500000000,
                "denominatorVnd": 12002000000
              },
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 0.5,
                "unit": "FRACTION",
                "property": "rikkaus.snapshot.insights.max-category-share"
              },
              "affectedRecords": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "2a6b3270-fd14-4943-9d27-26c528febc16",
                  "name": "Căn hộ Thảo Điền",
                  "route": "/api/v1/assets/2a6b3270-fd14-4943-9d27-26c528febc16"
                }
              ],
              "dueDate": null,
              "relativeDeviation": 0.249792,
              "noteId": "MANUAL_ENTRY_NOT_RECONCILED",
              "reason": null
            },
            {
              "findingId": "WEALTH_SNAPSHOT:UPCOMING_LIABILITY_DUE",
              "source": "WEALTH_SNAPSHOT",
              "ruleId": "UPCOMING_LIABILITY_DUE",
              "status": "ATTENTION",
              "tier": 1,
              "actionFamily": "RECONCILE_CASH_WITH_OBLIGATIONS",
              "observed": {
                "value": 1,
                "unit": "DAYS",
                "subject": null,
                "date": "2026-11-30",
                "numeratorVnd": null,
                "denominatorVnd": null
              },
              "threshold": {
                "comparison": "AT_MOST",
                "value": 30,
                "unit": "DAYS",
                "property": "rikkaus.snapshot.insights.due-window-days"
              },
              "affectedRecords": [
                {
                  "sourceType": "LIABILITY",
                  "sourceId": "ae3565c9-c077-44e2-99b9-c9b75c6aa873",
                  "name": "Thẻ tín dụng",
                  "route": "/api/v1/liabilities/ae3565c9-c077-44e2-99b9-c9b75c6aa873"
                },
                {
                  "sourceType": "LIABILITY",
                  "sourceId": "91189a8c-fb66-4385-ae3a-ad1304326463",
                  "name": "Khoản vay mua căn hộ",
                  "route": "/api/v1/liabilities/91189a8c-fb66-4385-ae3a-ad1304326463"
                }
              ],
              "dueDate": "2026-11-30",
              "relativeDeviation": 0.966667,
              "noteId": "MANUAL_ENTRY_NOT_RECONCILED",
              "reason": null
            },
            {
              "findingId": "WEALTH_SNAPSHOT:STALE_VALUATION",
              "source": "WEALTH_SNAPSHOT",
              "ruleId": "STALE_VALUATION",
              "status": "ATTENTION",
              "tier": 5,
              "actionFamily": "REFRESH_RECORD",
              "observed": {
                "value": 49,
                "unit": "DAYS",
                "subject": null,
                "date": "2026-10-11",
                "numeratorVnd": null,
                "denominatorVnd": null
              },
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 30,
                "unit": "DAYS",
                "property": "rikkaus.snapshot.insights.max-valuation-age-days"
              },
              "affectedRecords": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "2a6b3270-fd14-4943-9d27-26c528febc16",
                  "name": "Căn hộ Thảo Điền",
                  "route": "/api/v1/assets/2a6b3270-fd14-4943-9d27-26c528febc16"
                }
              ],
              "dueDate": null,
              "relativeDeviation": 0.633333,
              "noteId": "MANUAL_ENTRY_NOT_RECONCILED",
              "reason": null
            },
            {
              "findingId": "WEALTH_SNAPSHOT:STALE_EXCHANGE_RATE",
              "source": "WEALTH_SNAPSHOT",
              "ruleId": "STALE_EXCHANGE_RATE",
              "status": "ATTENTION",
              "tier": 5,
              "actionFamily": "REFRESH_RECORD",
              "observed": {
                "value": 78,
                "unit": "DAYS",
                "subject": null,
                "date": "2026-09-12",
                "numeratorVnd": null,
                "denominatorVnd": null
              },
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 5,
                "unit": "DAYS",
                "property": "rikkaus.snapshot.insights.max-exchange-rate-age-days"
              },
              "affectedRecords": [
                {
                  "sourceType": "EXCHANGE_RATE",
                  "sourceId": null,
                  "name": null,
                  "route": "/api/v1/settings/exchange-rate"
                },
                {
                  "sourceType": "ASSET",
                  "sourceId": "a1185672-3c42-4727-a637-7d880736b8bb",
                  "name": "Tài khoản USD",
                  "route": "/api/v1/assets/a1185672-3c42-4727-a637-7d880736b8bb"
                }
              ],
              "dueDate": null,
              "relativeDeviation": 14.6,
              "noteId": "USER_DECLARED_EXCHANGE_RATE",
              "reason": null
            },
            {
              "findingId": "FINANCIAL_HEALTH:INCOME_CONCENTRATION",
              "source": "FINANCIAL_HEALTH",
              "ruleId": "INCOME_CONCENTRATION",
              "status": "ATTENTION",
              "tier": 3,
              "actionFamily": "REVIEW_INCOME_SOURCES",
              "observed": {
                "value": 0.733333,
                "unit": "FRACTION",
                "subject": "SALARY",
                "date": null,
                "numeratorVnd": null,
                "denominatorVnd": null
              },
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 0.6,
                "unit": "FRACTION",
                "property": "rikkaus.cashflow.health.max-income-source-share"
              },
              "affectedRecords": [
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "36272ff1-7d9b-4807-a7d5-7712744dc192",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/36272ff1-7d9b-4807-a7d5-7712744dc192"
                }
              ],
              "dueDate": null,
              "relativeDeviation": 0.222222,
              "noteId": "MANUAL_ENTRY_NOT_RECONCILED",
              "reason": null
            },
            {
              "findingId": "GOAL_PROJECTION:GOAL_CONTRIBUTION_COVERAGE:53050c36-f244-4b15-952d-2db00496fd94",
              "source": "GOAL_PROJECTION",
              "ruleId": "GOAL_CONTRIBUTION_COVERAGE",
              "status": "ATTENTION",
              "tier": 4,
              "actionFamily": "REVIEW_GOAL_PLAN",
              "observed": {
                "value": 89.49,
                "unit": "PERCENT",
                "subject": null,
                "date": null,
                "numeratorVnd": 21000000,
                "denominatorVnd": 23466000
              },
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 100,
                "unit": "PERCENT",
                "property": "rikkaus.goals.projection.on-track-min-coverage-percent"
              },
              "affectedRecords": [
                {
                  "sourceType": "GOAL",
                  "sourceId": "53050c36-f244-4b15-952d-2db00496fd94",
                  "name": "Mua nhà phố Thủ Đức",
                  "route": "/api/v1/goals/53050c36-f244-4b15-952d-2db00496fd94"
                }
              ],
              "dueDate": "2029-11-30",
              "relativeDeviation": 0.1051,
              "noteId": "USER_ASSUMED_RETURN",
              "reason": null
            },
            {
              "findingId": "GOAL_PROJECTION:GOAL_CONTRIBUTION_COVERAGE:d4dff2d0-b308-4ca8-be1c-2fb66e8fd8f4",
              "source": "GOAL_PROJECTION",
              "ruleId": "GOAL_CONTRIBUTION_COVERAGE",
              "status": "ATTENTION",
              "tier": 4,
              "actionFamily": "REVIEW_GOAL_PLAN",
              "observed": {
                "value": 66.9,
                "unit": "PERCENT",
                "subject": null,
                "date": null,
                "numeratorVnd": 5000000,
                "denominatorVnd": 7473000
              },
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 100,
                "unit": "PERCENT",
                "property": "rikkaus.goals.projection.on-track-min-coverage-percent"
              },
              "affectedRecords": [
                {
                  "sourceType": "GOAL",
                  "sourceId": "d4dff2d0-b308-4ca8-be1c-2fb66e8fd8f4",
                  "name": "Học phí đại học cho con",
                  "route": "/api/v1/goals/d4dff2d0-b308-4ca8-be1c-2fb66e8fd8f4"
                }
              ],
              "dueDate": "2034-08-31",
              "relativeDeviation": 0.331,
              "noteId": "USER_ASSUMED_RETURN",
              "reason": null
            }
          ],
          "suggestions": [
            {
              "suggestionId": "WEALTH_SNAPSHOT:UPCOMING_LIABILITY_DUE",
              "rank": 1,
              "priority": true,
              "tier": 1,
              "actionFamily": "RECONCILE_CASH_WITH_OBLIGATIONS",
              "actionId": "COMPARE_CASH_WITH_UPCOMING_OBLIGATIONS",
              "action": "You may compare your cash and bank balances with the upcoming payments entered for Thẻ tín dụng, then review the result.",
              "findingIds": [
                "WEALTH_SNAPSHOT:UPCOMING_LIABILITY_DUE"
              ],
              "affectedRecords": [
                {
                  "sourceType": "LIABILITY",
                  "sourceId": "ae3565c9-c077-44e2-99b9-c9b75c6aa873",
                  "name": "Thẻ tín dụng",
                  "route": "/api/v1/liabilities/ae3565c9-c077-44e2-99b9-c9b75c6aa873"
                },
                {
                  "sourceType": "LIABILITY",
                  "sourceId": "91189a8c-fb66-4385-ae3a-ad1304326463",
                  "name": "Khoản vay mua căn hộ",
                  "route": "/api/v1/liabilities/91189a8c-fb66-4385-ae3a-ad1304326463"
                }
              ],
              "dueDate": "2026-11-30",
              "relativeDeviation": 0.966667,
              "noteIds": [
                "MANUAL_ENTRY_NOT_RECONCILED"
              ]
            },
            {
              "suggestionId": "WEALTH_SNAPSHOT:CATEGORY_CONCENTRATION",
              "rank": 2,
              "priority": true,
              "tier": 3,
              "actionFamily": "REVIEW_ASSET_CONCENTRATION",
              "actionId": "REVIEW_ASSET_CATEGORY_SHARE",
              "action": "You may review the share of the largest asset category, including Căn hộ Thảo Điền, alongside your expected liquidity needs, then review the result.",
              "findingIds": [
                "WEALTH_SNAPSHOT:CATEGORY_CONCENTRATION"
              ],
              "affectedRecords": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "2a6b3270-fd14-4943-9d27-26c528febc16",
                  "name": "Căn hộ Thảo Điền",
                  "route": "/api/v1/assets/2a6b3270-fd14-4943-9d27-26c528febc16"
                }
              ],
              "dueDate": null,
              "relativeDeviation": 0.249792,
              "noteIds": [
                "MANUAL_ENTRY_NOT_RECONCILED"
              ]
            },
            {
              "suggestionId": "FINANCIAL_HEALTH:INCOME_CONCENTRATION",
              "rank": 3,
              "priority": true,
              "tier": 3,
              "actionFamily": "REVIEW_INCOME_SOURCES",
              "actionId": "REVIEW_INCOME_SOURCE_MIX",
              "action": "You may review how the income of the period is spread across its sources, then review the result.",
              "findingIds": [
                "FINANCIAL_HEALTH:INCOME_CONCENTRATION"
              ],
              "affectedRecords": [
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "36272ff1-7d9b-4807-a7d5-7712744dc192",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/36272ff1-7d9b-4807-a7d5-7712744dc192"
                }
              ],
              "dueDate": null,
              "relativeDeviation": 0.222222,
              "noteIds": [
                "MANUAL_ENTRY_NOT_RECONCILED"
              ]
            },
            {
              "suggestionId": "GOAL_PROJECTION:GOAL_CONTRIBUTION_COVERAGE:53050c36-f244-4b15-952d-2db00496fd94",
              "rank": 4,
              "priority": false,
              "tier": 4,
              "actionFamily": "REVIEW_GOAL_PLAN",
              "actionId": "CONSIDER_GOAL_PLAN_OPTIONS",
              "action": "You may consider raising the monthly contribution, moving the target date, or adjusting the target amount of Mua nhà phố Thủ Đức, then review the result.",
              "findingIds": [
                "GOAL_PROJECTION:GOAL_CONTRIBUTION_COVERAGE:53050c36-f244-4b15-952d-2db00496fd94"
              ],
              "affectedRecords": [
                {
                  "sourceType": "GOAL",
                  "sourceId": "53050c36-f244-4b15-952d-2db00496fd94",
                  "name": "Mua nhà phố Thủ Đức",
                  "route": "/api/v1/goals/53050c36-f244-4b15-952d-2db00496fd94"
                }
              ],
              "dueDate": "2029-11-30",
              "relativeDeviation": 0.1051,
              "noteIds": [
                "USER_ASSUMED_RETURN"
              ]
            },
            {
              "suggestionId": "GOAL_PROJECTION:GOAL_CONTRIBUTION_COVERAGE:d4dff2d0-b308-4ca8-be1c-2fb66e8fd8f4",
              "rank": 5,
              "priority": false,
              "tier": 4,
              "actionFamily": "REVIEW_GOAL_PLAN",
              "actionId": "CONSIDER_GOAL_PLAN_OPTIONS",
              "action": "You may consider raising the monthly contribution, moving the target date, or adjusting the target amount of Học phí đại học cho con, then review the result.",
              "findingIds": [
                "GOAL_PROJECTION:GOAL_CONTRIBUTION_COVERAGE:d4dff2d0-b308-4ca8-be1c-2fb66e8fd8f4"
              ],
              "affectedRecords": [
                {
                  "sourceType": "GOAL",
                  "sourceId": "d4dff2d0-b308-4ca8-be1c-2fb66e8fd8f4",
                  "name": "Học phí đại học cho con",
                  "route": "/api/v1/goals/d4dff2d0-b308-4ca8-be1c-2fb66e8fd8f4"
                }
              ],
              "dueDate": "2034-08-31",
              "relativeDeviation": 0.331,
              "noteIds": [
                "USER_ASSUMED_RETURN"
              ]
            },
            {
              "suggestionId": "WEALTH_SNAPSHOT:STALE_EXCHANGE_RATE",
              "rank": 6,
              "priority": false,
              "tier": 5,
              "actionFamily": "REFRESH_RECORD",
              "actionId": "UPDATE_STALE_RECORD",
              "action": "You may update the declared USD/VND exchange rate so the report reads a current value, then review the result.",
              "findingIds": [
                "WEALTH_SNAPSHOT:STALE_EXCHANGE_RATE"
              ],
              "affectedRecords": [
                {
                  "sourceType": "EXCHANGE_RATE",
                  "sourceId": null,
                  "name": null,
                  "route": "/api/v1/settings/exchange-rate"
                },
                {
                  "sourceType": "ASSET",
                  "sourceId": "a1185672-3c42-4727-a637-7d880736b8bb",
                  "name": "Tài khoản USD",
                  "route": "/api/v1/assets/a1185672-3c42-4727-a637-7d880736b8bb"
                }
              ],
              "dueDate": null,
              "relativeDeviation": 14.6,
              "noteIds": [
                "USER_DECLARED_EXCHANGE_RATE"
              ]
            },
            {
              "suggestionId": "WEALTH_SNAPSHOT:STALE_VALUATION",
              "rank": 7,
              "priority": false,
              "tier": 5,
              "actionFamily": "REFRESH_RECORD",
              "actionId": "UPDATE_STALE_RECORD",
              "action": "You may update Căn hộ Thảo Điền so the report reads a current value, then review the result.",
              "findingIds": [
                "WEALTH_SNAPSHOT:STALE_VALUATION"
              ],
              "affectedRecords": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "2a6b3270-fd14-4943-9d27-26c528febc16",
                  "name": "Căn hộ Thảo Điền",
                  "route": "/api/v1/assets/2a6b3270-fd14-4943-9d27-26c528febc16"
                }
              ],
              "dueDate": null,
              "relativeDeviation": 0.633333,
              "noteIds": [
                "MANUAL_ENTRY_NOT_RECONCILED"
              ]
            }
          ]
        },
        "a stressed month: three tier-1 findings merge into one suggestion": {
          "asOfDate": "2026-11-29",
          "timeZone": "Asia/Ho_Chi_Minh",
          "month": "2026-11",
          "disclaimer": "This report is informational, based on the data you entered and the system's reference thresholds; it is not financial advice and does not guarantee any outcome.",
          "priorityMarkerCount": 3,
          "sources": [
            {
              "source": "WEALTH_SNAPSHOT",
              "route": "/api/v1/wealth-snapshot/insights",
              "findingCount": 6
            },
            {
              "source": "FINANCIAL_HEALTH",
              "route": "/api/v1/financial-health?month=2026-11",
              "findingCount": 6
            },
            {
              "source": "GOAL_PROJECTION",
              "route": "/api/v1/goal-projections",
              "findingCount": 0
            }
          ],
          "unevaluated": {
            "count": 0,
            "findings": []
          },
          "positive": [
            {
              "findingId": "WEALTH_SNAPSHOT:DEBT_TO_ASSET_RATIO",
              "source": "WEALTH_SNAPSHOT",
              "ruleId": "DEBT_TO_ASSET_RATIO",
              "status": "OK",
              "tier": null,
              "actionFamily": null,
              "observed": {
                "value": 0.352833,
                "unit": "FRACTION",
                "subject": null,
                "date": null,
                "numeratorVnd": 1532000000,
                "denominatorVnd": 4342000000
              },
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 0.4,
                "unit": "FRACTION",
                "property": "rikkaus.snapshot.insights.max-debt-to-asset-ratio"
              },
              "affectedRecords": [
                {
                  "sourceType": "LIABILITY",
                  "sourceId": "c9b1b800-9ee8-4dfc-93dd-3011b9317ff9",
                  "name": "Khoản vay mua căn hộ",
                  "route": "/api/v1/liabilities/c9b1b800-9ee8-4dfc-93dd-3011b9317ff9"
                },
                {
                  "sourceType": "LIABILITY",
                  "sourceId": "76b42fdb-3f83-4277-a612-40639fbc7636",
                  "name": "Thẻ tín dụng",
                  "route": "/api/v1/liabilities/76b42fdb-3f83-4277-a612-40639fbc7636"
                }
              ],
              "dueDate": null,
              "relativeDeviation": 0.117918,
              "noteId": "MANUAL_ENTRY_NOT_RECONCILED",
              "reason": null
            }
          ],
          "attention": [
            {
              "findingId": "WEALTH_SNAPSHOT:CATEGORY_CONCENTRATION",
              "source": "WEALTH_SNAPSHOT",
              "ruleId": "CATEGORY_CONCENTRATION",
              "status": "ATTENTION",
              "tier": 3,
              "actionFamily": "REVIEW_ASSET_CONCENTRATION",
              "observed": {
                "value": 0.990327,
                "unit": "FRACTION",
                "subject": "REAL_ESTATE",
                "date": null,
                "numeratorVnd": 4300000000,
                "denominatorVnd": 4342000000
              },
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 0.5,
                "unit": "FRACTION",
                "property": "rikkaus.snapshot.insights.max-category-share"
              },
              "affectedRecords": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "ed8778e5-41ce-4086-946a-74a060d8fdea",
                  "name": "Căn hộ cho thuê Quận 2",
                  "route": "/api/v1/assets/ed8778e5-41ce-4086-946a-74a060d8fdea"
                }
              ],
              "dueDate": null,
              "relativeDeviation": 0.980654,
              "noteId": "MANUAL_ENTRY_NOT_RECONCILED",
              "reason": null
            },
            {
              "findingId": "WEALTH_SNAPSHOT:LOW_LIQUIDITY_SHARE",
              "source": "WEALTH_SNAPSHOT",
              "ruleId": "LOW_LIQUIDITY_SHARE",
              "status": "ATTENTION",
              "tier": 3,
              "actionFamily": "RECONCILE_CASH_WITH_RESERVE",
              "observed": {
                "value": 0.009673,
                "unit": "FRACTION",
                "subject": null,
                "date": null,
                "numeratorVnd": 42000000,
                "denominatorVnd": 4342000000
              },
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 0.2,
                "unit": "FRACTION",
                "property": "rikkaus.snapshot.insights.min-liquid-share"
              },
              "affectedRecords": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "d92dc95e-6b7e-4c81-bc26-fcfad769ac18",
                  "name": "Tài khoản thanh toán",
                  "route": "/api/v1/assets/d92dc95e-6b7e-4c81-bc26-fcfad769ac18"
                },
                {
                  "sourceType": "ASSET",
                  "sourceId": "460aa344-166f-4a33-ad9b-d0733c254d1b",
                  "name": "Tiền mặt",
                  "route": "/api/v1/assets/460aa344-166f-4a33-ad9b-d0733c254d1b"
                }
              ],
              "dueDate": null,
              "relativeDeviation": 0.951635,
              "noteId": "MANUAL_ENTRY_NOT_RECONCILED",
              "reason": null
            },
            {
              "findingId": "WEALTH_SNAPSHOT:UPCOMING_LIABILITY_DUE",
              "source": "WEALTH_SNAPSHOT",
              "ruleId": "UPCOMING_LIABILITY_DUE",
              "status": "ATTENTION",
              "tier": 1,
              "actionFamily": "RECONCILE_CASH_WITH_OBLIGATIONS",
              "observed": {
                "value": 1,
                "unit": "DAYS",
                "subject": null,
                "date": "2026-11-30",
                "numeratorVnd": null,
                "denominatorVnd": null
              },
              "threshold": {
                "comparison": "AT_MOST",
                "value": 30,
                "unit": "DAYS",
                "property": "rikkaus.snapshot.insights.due-window-days"
              },
              "affectedRecords": [
                {
                  "sourceType": "LIABILITY",
                  "sourceId": "76b42fdb-3f83-4277-a612-40639fbc7636",
                  "name": "Thẻ tín dụng",
                  "route": "/api/v1/liabilities/76b42fdb-3f83-4277-a612-40639fbc7636"
                },
                {
                  "sourceType": "LIABILITY",
                  "sourceId": "c9b1b800-9ee8-4dfc-93dd-3011b9317ff9",
                  "name": "Khoản vay mua căn hộ",
                  "route": "/api/v1/liabilities/c9b1b800-9ee8-4dfc-93dd-3011b9317ff9"
                }
              ],
              "dueDate": "2026-11-30",
              "relativeDeviation": 0.966667,
              "noteId": "MANUAL_ENTRY_NOT_RECONCILED",
              "reason": null
            },
            {
              "findingId": "WEALTH_SNAPSHOT:STALE_VALUATION",
              "source": "WEALTH_SNAPSHOT",
              "ruleId": "STALE_VALUATION",
              "status": "ATTENTION",
              "tier": 5,
              "actionFamily": "REFRESH_RECORD",
              "observed": {
                "value": 53,
                "unit": "DAYS",
                "subject": null,
                "date": "2026-10-07",
                "numeratorVnd": null,
                "denominatorVnd": null
              },
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 30,
                "unit": "DAYS",
                "property": "rikkaus.snapshot.insights.max-valuation-age-days"
              },
              "affectedRecords": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "ed8778e5-41ce-4086-946a-74a060d8fdea",
                  "name": "Căn hộ cho thuê Quận 2",
                  "route": "/api/v1/assets/ed8778e5-41ce-4086-946a-74a060d8fdea"
                }
              ],
              "dueDate": null,
              "relativeDeviation": 0.766667,
              "noteId": "MANUAL_ENTRY_NOT_RECONCILED",
              "reason": null
            },
            {
              "findingId": "WEALTH_SNAPSHOT:STALE_EXCHANGE_RATE",
              "source": "WEALTH_SNAPSHOT",
              "ruleId": "STALE_EXCHANGE_RATE",
              "status": "ATTENTION",
              "tier": 5,
              "actionFamily": "REFRESH_RECORD",
              "observed": {
                "value": 78,
                "unit": "DAYS",
                "subject": null,
                "date": "2026-09-12",
                "numeratorVnd": null,
                "denominatorVnd": null
              },
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 5,
                "unit": "DAYS",
                "property": "rikkaus.snapshot.insights.max-exchange-rate-age-days"
              },
              "affectedRecords": [
                {
                  "sourceType": "EXCHANGE_RATE",
                  "sourceId": null,
                  "name": null,
                  "route": "/api/v1/settings/exchange-rate"
                }
              ],
              "dueDate": null,
              "relativeDeviation": 14.6,
              "noteId": "USER_DECLARED_EXCHANGE_RATE",
              "reason": null
            },
            {
              "findingId": "FINANCIAL_HEALTH:SPENDING_EXCEEDS_INCOME",
              "source": "FINANCIAL_HEALTH",
              "ruleId": "SPENDING_EXCEEDS_INCOME",
              "status": "ATTENTION",
              "tier": 2,
              "actionFamily": "REVIEW_PERIOD_SPENDING",
              "observed": {
                "value": -57250000,
                "unit": "VND",
                "subject": null,
                "date": null,
                "numeratorVnd": null,
                "denominatorVnd": null
              },
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 0,
                "unit": "VND",
                "property": null
              },
              "affectedRecords": [
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "f8b4e3eb-c30d-4cd3-af21-a16d5d7c940b",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/f8b4e3eb-c30d-4cd3-af21-a16d5d7c940b"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "89323daf-a885-4497-aa33-adfab8788f6b",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/89323daf-a885-4497-aa33-adfab8788f6b"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "f8ac3dc3-7d8d-49ca-a0b5-4c303a3a910f",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/f8ac3dc3-7d8d-49ca-a0b5-4c303a3a910f"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "0e4248e7-b7b4-4c52-920a-c8c5b5e5dc1a",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/0e4248e7-b7b4-4c52-920a-c8c5b5e5dc1a"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "28e16bb4-5723-4bca-ac78-7750dffe37c8",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/28e16bb4-5723-4bca-ac78-7750dffe37c8"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "2cb278e1-70ee-48ee-9b91-eceef9f2c5b0",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/2cb278e1-70ee-48ee-9b91-eceef9f2c5b0"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "14f7ae48-481d-4a6a-a8b0-3cf2eaf90986",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/14f7ae48-481d-4a6a-a8b0-3cf2eaf90986"
                }
              ],
              "dueDate": null,
              "relativeDeviation": null,
              "noteId": "MANUAL_ENTRY_NOT_RECONCILED",
              "reason": null
            },
            {
              "findingId": "FINANCIAL_HEALTH:FORECAST_CASH_NEGATIVE",
              "source": "FINANCIAL_HEALTH",
              "ruleId": "FORECAST_CASH_NEGATIVE",
              "status": "ATTENTION",
              "tier": 1,
              "actionFamily": "RECONCILE_CASH_WITH_OBLIGATIONS",
              "observed": {
                "value": -97050000,
                "unit": "VND",
                "subject": null,
                "date": "2027-02-22",
                "numeratorVnd": null,
                "denominatorVnd": null
              },
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 0,
                "unit": "VND",
                "property": null
              },
              "affectedRecords": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "460aa344-166f-4a33-ad9b-d0733c254d1b",
                  "name": null,
                  "route": "/api/v1/assets/460aa344-166f-4a33-ad9b-d0733c254d1b"
                },
                {
                  "sourceType": "ASSET",
                  "sourceId": "d92dc95e-6b7e-4c81-bc26-fcfad769ac18",
                  "name": null,
                  "route": "/api/v1/assets/d92dc95e-6b7e-4c81-bc26-fcfad769ac18"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "f8b4e3eb-c30d-4cd3-af21-a16d5d7c940b",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/f8b4e3eb-c30d-4cd3-af21-a16d5d7c940b"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "89323daf-a885-4497-aa33-adfab8788f6b",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/89323daf-a885-4497-aa33-adfab8788f6b"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "0e4248e7-b7b4-4c52-920a-c8c5b5e5dc1a",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/0e4248e7-b7b4-4c52-920a-c8c5b5e5dc1a"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "28e16bb4-5723-4bca-ac78-7750dffe37c8",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/28e16bb4-5723-4bca-ac78-7750dffe37c8"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "2cb278e1-70ee-48ee-9b91-eceef9f2c5b0",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/2cb278e1-70ee-48ee-9b91-eceef9f2c5b0"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "14f7ae48-481d-4a6a-a8b0-3cf2eaf90986",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/14f7ae48-481d-4a6a-a8b0-3cf2eaf90986"
                }
              ],
              "dueDate": null,
              "relativeDeviation": null,
              "noteId": "FORECAST_FROM_ENTERED_SCHEDULES",
              "reason": null
            },
            {
              "findingId": "FINANCIAL_HEALTH:RESERVE_BELOW_REFERENCE",
              "source": "FINANCIAL_HEALTH",
              "ruleId": "RESERVE_BELOW_REFERENCE",
              "status": "ATTENTION",
              "tier": 3,
              "actionFamily": "RECONCILE_CASH_WITH_RESERVE",
              "observed": {
                "value": 0.7,
                "unit": "MONTHS",
                "subject": null,
                "date": null,
                "numeratorVnd": 42000000,
                "denominatorVnd": 61600000
              },
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 3,
                "unit": "MONTHS",
                "property": "rikkaus.cashflow.health.min-reserve-months"
              },
              "affectedRecords": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "d92dc95e-6b7e-4c81-bc26-fcfad769ac18",
                  "name": null,
                  "route": "/api/v1/assets/d92dc95e-6b7e-4c81-bc26-fcfad769ac18"
                },
                {
                  "sourceType": "ASSET",
                  "sourceId": "460aa344-166f-4a33-ad9b-d0733c254d1b",
                  "name": null,
                  "route": "/api/v1/assets/460aa344-166f-4a33-ad9b-d0733c254d1b"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "0e4248e7-b7b4-4c52-920a-c8c5b5e5dc1a",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/0e4248e7-b7b4-4c52-920a-c8c5b5e5dc1a"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "14f7ae48-481d-4a6a-a8b0-3cf2eaf90986",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/14f7ae48-481d-4a6a-a8b0-3cf2eaf90986"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "28e16bb4-5723-4bca-ac78-7750dffe37c8",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/28e16bb4-5723-4bca-ac78-7750dffe37c8"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "2cb278e1-70ee-48ee-9b91-eceef9f2c5b0",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/2cb278e1-70ee-48ee-9b91-eceef9f2c5b0"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "f8ac3dc3-7d8d-49ca-a0b5-4c303a3a910f",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/f8ac3dc3-7d8d-49ca-a0b5-4c303a3a910f"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "f8b4e3eb-c30d-4cd3-af21-a16d5d7c940b",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/f8b4e3eb-c30d-4cd3-af21-a16d5d7c940b"
                }
              ],
              "dueDate": null,
              "relativeDeviation": 0.766667,
              "noteId": "MANUAL_ENTRY_NOT_RECONCILED",
              "reason": null
            },
            {
              "findingId": "FINANCIAL_HEALTH:HIGH_DEBT_PAYMENT_BURDEN",
              "source": "FINANCIAL_HEALTH",
              "ruleId": "HIGH_DEBT_PAYMENT_BURDEN",
              "status": "ATTENTION",
              "tier": 2,
              "actionFamily": "REVIEW_DEBT_PAYMENTS",
              "observed": {
                "value": 1.097973,
                "unit": "FRACTION",
                "subject": null,
                "date": null,
                "numeratorVnd": 16250000,
                "denominatorVnd": 14800000
              },
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 0.35,
                "unit": "FRACTION",
                "property": "rikkaus.cashflow.health.max-debt-payment-burden"
              },
              "affectedRecords": [
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "0e4248e7-b7b4-4c52-920a-c8c5b5e5dc1a",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/0e4248e7-b7b4-4c52-920a-c8c5b5e5dc1a"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "28e16bb4-5723-4bca-ac78-7750dffe37c8",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/28e16bb4-5723-4bca-ac78-7750dffe37c8"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "89323daf-a885-4497-aa33-adfab8788f6b",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/89323daf-a885-4497-aa33-adfab8788f6b"
                }
              ],
              "dueDate": null,
              "relativeDeviation": 2.137066,
              "noteId": "MANUAL_ENTRY_NOT_RECONCILED",
              "reason": null
            },
            {
              "findingId": "FINANCIAL_HEALTH:LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS",
              "source": "FINANCIAL_HEALTH",
              "ruleId": "LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS",
              "status": "ATTENTION",
              "tier": 1,
              "actionFamily": "RECONCILE_CASH_WITH_OBLIGATIONS",
              "observed": {
                "value": 42000000,
                "unit": "VND",
                "subject": null,
                "date": null,
                "numeratorVnd": null,
                "denominatorVnd": null
              },
              "threshold": {
                "comparison": "LESS_THAN",
                "value": 50750000,
                "unit": "VND",
                "property": "rikkaus.cashflow.health.due-window-days"
              },
              "affectedRecords": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "d92dc95e-6b7e-4c81-bc26-fcfad769ac18",
                  "name": null,
                  "route": "/api/v1/assets/d92dc95e-6b7e-4c81-bc26-fcfad769ac18"
                },
                {
                  "sourceType": "ASSET",
                  "sourceId": "460aa344-166f-4a33-ad9b-d0733c254d1b",
                  "name": null,
                  "route": "/api/v1/assets/460aa344-166f-4a33-ad9b-d0733c254d1b"
                },
                {
                  "sourceType": "LIABILITY",
                  "sourceId": "76b42fdb-3f83-4277-a612-40639fbc7636",
                  "name": null,
                  "route": "/api/v1/liabilities/76b42fdb-3f83-4277-a612-40639fbc7636"
                },
                {
                  "sourceType": "LIABILITY",
                  "sourceId": "c9b1b800-9ee8-4dfc-93dd-3011b9317ff9",
                  "name": null,
                  "route": "/api/v1/liabilities/c9b1b800-9ee8-4dfc-93dd-3011b9317ff9"
                }
              ],
              "dueDate": "2026-11-30",
              "relativeDeviation": 0.172414,
              "noteId": "MANUAL_ENTRY_NOT_RECONCILED",
              "reason": null
            },
            {
              "findingId": "FINANCIAL_HEALTH:INCOME_CONCENTRATION",
              "source": "FINANCIAL_HEALTH",
              "ruleId": "INCOME_CONCENTRATION",
              "status": "ATTENTION",
              "tier": 3,
              "actionFamily": "REVIEW_INCOME_SOURCES",
              "observed": {
                "value": 1,
                "unit": "FRACTION",
                "subject": "RENTAL_INCOME",
                "date": null,
                "numeratorVnd": null,
                "denominatorVnd": null
              },
              "threshold": {
                "comparison": "GREATER_THAN",
                "value": 0.6,
                "unit": "FRACTION",
                "property": "rikkaus.cashflow.health.max-income-source-share"
              },
              "affectedRecords": [
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "89323daf-a885-4497-aa33-adfab8788f6b",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/89323daf-a885-4497-aa33-adfab8788f6b"
                }
              ],
              "dueDate": null,
              "relativeDeviation": 0.666667,
              "noteId": "MANUAL_ENTRY_NOT_RECONCILED",
              "reason": null
            }
          ],
          "suggestions": [
            {
              "suggestionId": "WEALTH_SNAPSHOT:UPCOMING_LIABILITY_DUE+FINANCIAL_HEALTH:LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS+FINANCIAL_HEALTH:FORECAST_CASH_NEGATIVE",
              "rank": 1,
              "priority": true,
              "tier": 1,
              "actionFamily": "RECONCILE_CASH_WITH_OBLIGATIONS",
              "actionId": "COMPARE_CASH_WITH_UPCOMING_OBLIGATIONS",
              "action": "You may compare your cash and bank balances with the upcoming payments entered for Thẻ tín dụng, then review the result.",
              "findingIds": [
                "WEALTH_SNAPSHOT:UPCOMING_LIABILITY_DUE",
                "FINANCIAL_HEALTH:LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS",
                "FINANCIAL_HEALTH:FORECAST_CASH_NEGATIVE"
              ],
              "affectedRecords": [
                {
                  "sourceType": "LIABILITY",
                  "sourceId": "76b42fdb-3f83-4277-a612-40639fbc7636",
                  "name": "Thẻ tín dụng",
                  "route": "/api/v1/liabilities/76b42fdb-3f83-4277-a612-40639fbc7636"
                },
                {
                  "sourceType": "LIABILITY",
                  "sourceId": "c9b1b800-9ee8-4dfc-93dd-3011b9317ff9",
                  "name": "Khoản vay mua căn hộ",
                  "route": "/api/v1/liabilities/c9b1b800-9ee8-4dfc-93dd-3011b9317ff9"
                },
                {
                  "sourceType": "ASSET",
                  "sourceId": "d92dc95e-6b7e-4c81-bc26-fcfad769ac18",
                  "name": null,
                  "route": "/api/v1/assets/d92dc95e-6b7e-4c81-bc26-fcfad769ac18"
                },
                {
                  "sourceType": "ASSET",
                  "sourceId": "460aa344-166f-4a33-ad9b-d0733c254d1b",
                  "name": null,
                  "route": "/api/v1/assets/460aa344-166f-4a33-ad9b-d0733c254d1b"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "f8b4e3eb-c30d-4cd3-af21-a16d5d7c940b",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/f8b4e3eb-c30d-4cd3-af21-a16d5d7c940b"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "89323daf-a885-4497-aa33-adfab8788f6b",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/89323daf-a885-4497-aa33-adfab8788f6b"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "0e4248e7-b7b4-4c52-920a-c8c5b5e5dc1a",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/0e4248e7-b7b4-4c52-920a-c8c5b5e5dc1a"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "28e16bb4-5723-4bca-ac78-7750dffe37c8",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/28e16bb4-5723-4bca-ac78-7750dffe37c8"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "2cb278e1-70ee-48ee-9b91-eceef9f2c5b0",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/2cb278e1-70ee-48ee-9b91-eceef9f2c5b0"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "14f7ae48-481d-4a6a-a8b0-3cf2eaf90986",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/14f7ae48-481d-4a6a-a8b0-3cf2eaf90986"
                }
              ],
              "dueDate": "2026-11-30",
              "relativeDeviation": 0.966667,
              "noteIds": [
                "MANUAL_ENTRY_NOT_RECONCILED",
                "FORECAST_FROM_ENTERED_SCHEDULES"
              ]
            },
            {
              "suggestionId": "FINANCIAL_HEALTH:HIGH_DEBT_PAYMENT_BURDEN",
              "rank": 2,
              "priority": true,
              "tier": 2,
              "actionFamily": "REVIEW_DEBT_PAYMENTS",
              "actionId": "CHECK_DEBT_PAYMENTS_AGAINST_INCOME",
              "action": "You may check the debt payments you entered against the income of the period, then review the result.",
              "findingIds": [
                "FINANCIAL_HEALTH:HIGH_DEBT_PAYMENT_BURDEN"
              ],
              "affectedRecords": [
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "0e4248e7-b7b4-4c52-920a-c8c5b5e5dc1a",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/0e4248e7-b7b4-4c52-920a-c8c5b5e5dc1a"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "28e16bb4-5723-4bca-ac78-7750dffe37c8",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/28e16bb4-5723-4bca-ac78-7750dffe37c8"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "89323daf-a885-4497-aa33-adfab8788f6b",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/89323daf-a885-4497-aa33-adfab8788f6b"
                }
              ],
              "dueDate": null,
              "relativeDeviation": 2.137066,
              "noteIds": [
                "MANUAL_ENTRY_NOT_RECONCILED"
              ]
            },
            {
              "suggestionId": "FINANCIAL_HEALTH:SPENDING_EXCEEDS_INCOME",
              "rank": 3,
              "priority": true,
              "tier": 2,
              "actionFamily": "REVIEW_PERIOD_SPENDING",
              "actionId": "REVIEW_LARGEST_PERIOD_EXPENSES",
              "action": "You may review the largest expenses of the period and check that the recurring entries still match reality, then review the result.",
              "findingIds": [
                "FINANCIAL_HEALTH:SPENDING_EXCEEDS_INCOME"
              ],
              "affectedRecords": [
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "f8b4e3eb-c30d-4cd3-af21-a16d5d7c940b",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/f8b4e3eb-c30d-4cd3-af21-a16d5d7c940b"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "89323daf-a885-4497-aa33-adfab8788f6b",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/89323daf-a885-4497-aa33-adfab8788f6b"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "f8ac3dc3-7d8d-49ca-a0b5-4c303a3a910f",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/f8ac3dc3-7d8d-49ca-a0b5-4c303a3a910f"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "0e4248e7-b7b4-4c52-920a-c8c5b5e5dc1a",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/0e4248e7-b7b4-4c52-920a-c8c5b5e5dc1a"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "28e16bb4-5723-4bca-ac78-7750dffe37c8",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/28e16bb4-5723-4bca-ac78-7750dffe37c8"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "2cb278e1-70ee-48ee-9b91-eceef9f2c5b0",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/2cb278e1-70ee-48ee-9b91-eceef9f2c5b0"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "14f7ae48-481d-4a6a-a8b0-3cf2eaf90986",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/14f7ae48-481d-4a6a-a8b0-3cf2eaf90986"
                }
              ],
              "dueDate": null,
              "relativeDeviation": null,
              "noteIds": [
                "MANUAL_ENTRY_NOT_RECONCILED"
              ]
            },
            {
              "suggestionId": "WEALTH_SNAPSHOT:CATEGORY_CONCENTRATION",
              "rank": 4,
              "priority": false,
              "tier": 3,
              "actionFamily": "REVIEW_ASSET_CONCENTRATION",
              "actionId": "REVIEW_ASSET_CATEGORY_SHARE",
              "action": "You may review the share of the largest asset category, including Căn hộ cho thuê Quận 2, alongside your expected liquidity needs, then review the result.",
              "findingIds": [
                "WEALTH_SNAPSHOT:CATEGORY_CONCENTRATION"
              ],
              "affectedRecords": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "ed8778e5-41ce-4086-946a-74a060d8fdea",
                  "name": "Căn hộ cho thuê Quận 2",
                  "route": "/api/v1/assets/ed8778e5-41ce-4086-946a-74a060d8fdea"
                }
              ],
              "dueDate": null,
              "relativeDeviation": 0.980654,
              "noteIds": [
                "MANUAL_ENTRY_NOT_RECONCILED"
              ]
            },
            {
              "suggestionId": "WEALTH_SNAPSHOT:LOW_LIQUIDITY_SHARE+FINANCIAL_HEALTH:RESERVE_BELOW_REFERENCE",
              "rank": 5,
              "priority": false,
              "tier": 3,
              "actionFamily": "RECONCILE_CASH_WITH_RESERVE",
              "actionId": "COMPARE_LIQUID_ASSETS_WITH_RESERVE",
              "action": "You may compare the cash you can use at once, such as Tài khoản thanh toán, with your reserve and upcoming needs, then review the result.",
              "findingIds": [
                "WEALTH_SNAPSHOT:LOW_LIQUIDITY_SHARE",
                "FINANCIAL_HEALTH:RESERVE_BELOW_REFERENCE"
              ],
              "affectedRecords": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "d92dc95e-6b7e-4c81-bc26-fcfad769ac18",
                  "name": "Tài khoản thanh toán",
                  "route": "/api/v1/assets/d92dc95e-6b7e-4c81-bc26-fcfad769ac18"
                },
                {
                  "sourceType": "ASSET",
                  "sourceId": "460aa344-166f-4a33-ad9b-d0733c254d1b",
                  "name": "Tiền mặt",
                  "route": "/api/v1/assets/460aa344-166f-4a33-ad9b-d0733c254d1b"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "0e4248e7-b7b4-4c52-920a-c8c5b5e5dc1a",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/0e4248e7-b7b4-4c52-920a-c8c5b5e5dc1a"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "14f7ae48-481d-4a6a-a8b0-3cf2eaf90986",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/14f7ae48-481d-4a6a-a8b0-3cf2eaf90986"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "28e16bb4-5723-4bca-ac78-7750dffe37c8",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/28e16bb4-5723-4bca-ac78-7750dffe37c8"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "2cb278e1-70ee-48ee-9b91-eceef9f2c5b0",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/2cb278e1-70ee-48ee-9b91-eceef9f2c5b0"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "f8ac3dc3-7d8d-49ca-a0b5-4c303a3a910f",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/f8ac3dc3-7d8d-49ca-a0b5-4c303a3a910f"
                },
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "f8b4e3eb-c30d-4cd3-af21-a16d5d7c940b",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/f8b4e3eb-c30d-4cd3-af21-a16d5d7c940b"
                }
              ],
              "dueDate": null,
              "relativeDeviation": 0.951635,
              "noteIds": [
                "MANUAL_ENTRY_NOT_RECONCILED"
              ]
            },
            {
              "suggestionId": "FINANCIAL_HEALTH:INCOME_CONCENTRATION",
              "rank": 6,
              "priority": false,
              "tier": 3,
              "actionFamily": "REVIEW_INCOME_SOURCES",
              "actionId": "REVIEW_INCOME_SOURCE_MIX",
              "action": "You may review how the income of the period is spread across its sources, then review the result.",
              "findingIds": [
                "FINANCIAL_HEALTH:INCOME_CONCENTRATION"
              ],
              "affectedRecords": [
                {
                  "sourceType": "CASH_FLOW_ENTRY",
                  "sourceId": "89323daf-a885-4497-aa33-adfab8788f6b",
                  "name": null,
                  "route": "/api/v1/cash-flow-entries/89323daf-a885-4497-aa33-adfab8788f6b"
                }
              ],
              "dueDate": null,
              "relativeDeviation": 0.666667,
              "noteIds": [
                "MANUAL_ENTRY_NOT_RECONCILED"
              ]
            },
            {
              "suggestionId": "WEALTH_SNAPSHOT:STALE_EXCHANGE_RATE",
              "rank": 7,
              "priority": false,
              "tier": 5,
              "actionFamily": "REFRESH_RECORD",
              "actionId": "UPDATE_STALE_RECORD",
              "action": "You may update the declared USD/VND exchange rate so the report reads a current value, then review the result.",
              "findingIds": [
                "WEALTH_SNAPSHOT:STALE_EXCHANGE_RATE"
              ],
              "affectedRecords": [
                {
                  "sourceType": "EXCHANGE_RATE",
                  "sourceId": null,
                  "name": null,
                  "route": "/api/v1/settings/exchange-rate"
                }
              ],
              "dueDate": null,
              "relativeDeviation": 14.6,
              "noteIds": [
                "USER_DECLARED_EXCHANGE_RATE"
              ]
            },
            {
              "suggestionId": "WEALTH_SNAPSHOT:STALE_VALUATION",
              "rank": 8,
              "priority": false,
              "tier": 5,
              "actionFamily": "REFRESH_RECORD",
              "actionId": "UPDATE_STALE_RECORD",
              "action": "You may update Căn hộ cho thuê Quận 2 so the report reads a current value, then review the result.",
              "findingIds": [
                "WEALTH_SNAPSHOT:STALE_VALUATION"
              ],
              "affectedRecords": [
                {
                  "sourceType": "ASSET",
                  "sourceId": "ed8778e5-41ce-4086-946a-74a060d8fdea",
                  "name": "Căn hộ cho thuê Quận 2",
                  "route": "/api/v1/assets/ed8778e5-41ce-4086-946a-74a060d8fdea"
                }
              ],
              "dueDate": null,
              "relativeDeviation": 0.766667,
              "noteIds": [
                "MANUAL_ENTRY_NOT_RECONCILED"
              ]
            }
          ]
        },
        "a user with no record yet": {
          "asOfDate": "2026-11-29",
          "timeZone": "Asia/Ho_Chi_Minh",
          "month": "2026-11",
          "disclaimer": "This report is informational, based on the data you entered and the system's reference thresholds; it is not financial advice and does not guarantee any outcome.",
          "priorityMarkerCount": 3,
          "sources": [
            {
              "source": "WEALTH_SNAPSHOT",
              "route": "/api/v1/wealth-snapshot/insights",
              "findingCount": 6
            },
            {
              "source": "FINANCIAL_HEALTH",
              "route": "/api/v1/financial-health?month=2026-11",
              "findingCount": 6
            },
            {
              "source": "GOAL_PROJECTION",
              "route": "/api/v1/goal-projections",
              "findingCount": 0
            }
          ],
          "unevaluated": {
            "count": 12,
            "findings": [
              {
                "findingId": "WEALTH_SNAPSHOT:CATEGORY_CONCENTRATION",
                "source": "WEALTH_SNAPSHOT",
                "ruleId": "CATEGORY_CONCENTRATION",
                "status": "NOT_EVALUATED",
                "tier": null,
                "actionFamily": null,
                "observed": null,
                "threshold": {
                  "comparison": "GREATER_THAN",
                  "value": 0.5,
                  "unit": "FRACTION",
                  "property": "rikkaus.snapshot.insights.max-category-share"
                },
                "affectedRecords": [],
                "dueDate": null,
                "relativeDeviation": null,
                "noteId": "MANUAL_ENTRY_NOT_RECONCILED",
                "reason": "NO_ASSETS"
              },
              {
                "findingId": "WEALTH_SNAPSHOT:DEBT_TO_ASSET_RATIO",
                "source": "WEALTH_SNAPSHOT",
                "ruleId": "DEBT_TO_ASSET_RATIO",
                "status": "NOT_EVALUATED",
                "tier": null,
                "actionFamily": null,
                "observed": null,
                "threshold": {
                  "comparison": "GREATER_THAN",
                  "value": 0.4,
                  "unit": "FRACTION",
                  "property": "rikkaus.snapshot.insights.max-debt-to-asset-ratio"
                },
                "affectedRecords": [],
                "dueDate": null,
                "relativeDeviation": null,
                "noteId": "MANUAL_ENTRY_NOT_RECONCILED",
                "reason": "NO_ASSETS"
              },
              {
                "findingId": "WEALTH_SNAPSHOT:LOW_LIQUIDITY_SHARE",
                "source": "WEALTH_SNAPSHOT",
                "ruleId": "LOW_LIQUIDITY_SHARE",
                "status": "NOT_EVALUATED",
                "tier": null,
                "actionFamily": null,
                "observed": null,
                "threshold": {
                  "comparison": "LESS_THAN",
                  "value": 0.2,
                  "unit": "FRACTION",
                  "property": "rikkaus.snapshot.insights.min-liquid-share"
                },
                "affectedRecords": [],
                "dueDate": null,
                "relativeDeviation": null,
                "noteId": "MANUAL_ENTRY_NOT_RECONCILED",
                "reason": "NO_ASSETS"
              },
              {
                "findingId": "WEALTH_SNAPSHOT:UPCOMING_LIABILITY_DUE",
                "source": "WEALTH_SNAPSHOT",
                "ruleId": "UPCOMING_LIABILITY_DUE",
                "status": "NOT_EVALUATED",
                "tier": null,
                "actionFamily": null,
                "observed": null,
                "threshold": {
                  "comparison": "AT_MOST",
                  "value": 30,
                  "unit": "DAYS",
                  "property": "rikkaus.snapshot.insights.due-window-days"
                },
                "affectedRecords": [],
                "dueDate": null,
                "relativeDeviation": null,
                "noteId": "MANUAL_ENTRY_NOT_RECONCILED",
                "reason": "NO_LIABILITIES"
              },
              {
                "findingId": "WEALTH_SNAPSHOT:STALE_VALUATION",
                "source": "WEALTH_SNAPSHOT",
                "ruleId": "STALE_VALUATION",
                "status": "NOT_EVALUATED",
                "tier": null,
                "actionFamily": null,
                "observed": null,
                "threshold": {
                  "comparison": "GREATER_THAN",
                  "value": 30,
                  "unit": "DAYS",
                  "property": "rikkaus.snapshot.insights.max-valuation-age-days"
                },
                "affectedRecords": [],
                "dueDate": null,
                "relativeDeviation": null,
                "noteId": "MANUAL_ENTRY_NOT_RECONCILED",
                "reason": "NO_ASSETS"
              },
              {
                "findingId": "WEALTH_SNAPSHOT:STALE_EXCHANGE_RATE",
                "source": "WEALTH_SNAPSHOT",
                "ruleId": "STALE_EXCHANGE_RATE",
                "status": "NOT_EVALUATED",
                "tier": null,
                "actionFamily": null,
                "observed": null,
                "threshold": {
                  "comparison": "GREATER_THAN",
                  "value": 5,
                  "unit": "DAYS",
                  "property": "rikkaus.snapshot.insights.max-exchange-rate-age-days"
                },
                "affectedRecords": [],
                "dueDate": null,
                "relativeDeviation": null,
                "noteId": "MANUAL_ENTRY_NOT_RECONCILED",
                "reason": "MISSING_EXCHANGE_RATE"
              },
              {
                "findingId": "FINANCIAL_HEALTH:SPENDING_EXCEEDS_INCOME",
                "source": "FINANCIAL_HEALTH",
                "ruleId": "SPENDING_EXCEEDS_INCOME",
                "status": "NOT_EVALUATED",
                "tier": null,
                "actionFamily": null,
                "observed": null,
                "threshold": {
                  "comparison": "LESS_THAN",
                  "value": 0,
                  "unit": "VND",
                  "property": null
                },
                "affectedRecords": [],
                "dueDate": null,
                "relativeDeviation": null,
                "noteId": "MANUAL_ENTRY_NOT_RECONCILED",
                "reason": "NO_CASH_FLOW_IN_MONTH"
              },
              {
                "findingId": "FINANCIAL_HEALTH:FORECAST_CASH_NEGATIVE",
                "source": "FINANCIAL_HEALTH",
                "ruleId": "FORECAST_CASH_NEGATIVE",
                "status": "NOT_EVALUATED",
                "tier": null,
                "actionFamily": null,
                "observed": null,
                "threshold": {
                  "comparison": "LESS_THAN",
                  "value": 0,
                  "unit": "VND",
                  "property": null
                },
                "affectedRecords": [],
                "dueDate": null,
                "relativeDeviation": null,
                "noteId": "FORECAST_FROM_ENTERED_SCHEDULES",
                "reason": "INDICATOR_UNAVAILABLE"
              },
              {
                "findingId": "FINANCIAL_HEALTH:RESERVE_BELOW_REFERENCE",
                "source": "FINANCIAL_HEALTH",
                "ruleId": "RESERVE_BELOW_REFERENCE",
                "status": "NOT_EVALUATED",
                "tier": null,
                "actionFamily": null,
                "observed": null,
                "threshold": {
                  "comparison": "LESS_THAN",
                  "value": 3,
                  "unit": "MONTHS",
                  "property": "rikkaus.cashflow.health.min-reserve-months"
                },
                "affectedRecords": [],
                "dueDate": null,
                "relativeDeviation": null,
                "noteId": "MANUAL_ENTRY_NOT_RECONCILED",
                "reason": "INDICATOR_UNAVAILABLE"
              },
              {
                "findingId": "FINANCIAL_HEALTH:HIGH_DEBT_PAYMENT_BURDEN",
                "source": "FINANCIAL_HEALTH",
                "ruleId": "HIGH_DEBT_PAYMENT_BURDEN",
                "status": "NOT_EVALUATED",
                "tier": null,
                "actionFamily": null,
                "observed": null,
                "threshold": {
                  "comparison": "GREATER_THAN",
                  "value": 0.35,
                  "unit": "FRACTION",
                  "property": "rikkaus.cashflow.health.max-debt-payment-burden"
                },
                "affectedRecords": [],
                "dueDate": null,
                "relativeDeviation": null,
                "noteId": "MANUAL_ENTRY_NOT_RECONCILED",
                "reason": "INDICATOR_UNAVAILABLE"
              },
              {
                "findingId": "FINANCIAL_HEALTH:LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS",
                "source": "FINANCIAL_HEALTH",
                "ruleId": "LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS",
                "status": "NOT_EVALUATED",
                "tier": null,
                "actionFamily": null,
                "observed": null,
                "threshold": {
                  "comparison": "LESS_THAN",
                  "value": 0,
                  "unit": "VND",
                  "property": "rikkaus.cashflow.health.due-window-days"
                },
                "affectedRecords": [],
                "dueDate": null,
                "relativeDeviation": null,
                "noteId": "MANUAL_ENTRY_NOT_RECONCILED",
                "reason": "NO_CASH_ACCOUNTS"
              },
              {
                "findingId": "FINANCIAL_HEALTH:INCOME_CONCENTRATION",
                "source": "FINANCIAL_HEALTH",
                "ruleId": "INCOME_CONCENTRATION",
                "status": "NOT_EVALUATED",
                "tier": null,
                "actionFamily": null,
                "observed": null,
                "threshold": {
                  "comparison": "GREATER_THAN",
                  "value": 0.6,
                  "unit": "FRACTION",
                  "property": "rikkaus.cashflow.health.max-income-source-share"
                },
                "affectedRecords": [],
                "dueDate": null,
                "relativeDeviation": null,
                "noteId": "MANUAL_ENTRY_NOT_RECONCILED",
                "reason": "NO_INCOME"
              }
            ]
          },
          "positive": [],
          "attention": [],
          "suggestions": []
        }
      }
    },
    "400": {
      "contentType": "application/problem+json",
      "examples": {
        "month not in the form YYYY-MM": {
          "type": "urn:rikkaus:problem:validation-failed",
          "title": "Request validation failed",
          "status": 400,
          "detail": "Request validation failed.",
          "instance": "/api/v1/advisor-report",
          "correlationId": "8d2b6e14-5c3a-4f97-b1e0-73a9c4d2f605",
          "errors": [
            {
              "field": "month",
              "message": "must be a calendar month in the form YYYY-MM"
            }
          ]
        }
      }
    }
  }
} as const;
