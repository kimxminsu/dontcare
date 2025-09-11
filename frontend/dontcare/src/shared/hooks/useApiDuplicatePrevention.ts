import { useCallback } from 'react';
import { useApiRequestStore, type ApiRequestType } from '@/shared/stores/apiRequestStore';

/**
 * API 중복 방지를 위한 공통 훅
 *
 * @description
 * - 전역 상태를 활용한 중복 요청 방지
 * - 타입 안전성 보장
 * - 재사용 가능한 로직 제공
 */
export const useApiDuplicatePrevention = () => {
  const { isTypePending, isRequestPending } = useApiRequestStore();

  /**
   * 특정 타입의 요청이 진행 중인지 확인
   */
  const isTypeRequestPending = useCallback(
    (type: ApiRequestType) => isTypePending(type),
    [isTypePending],
  );

  /**
   * 여러 타입의 요청 중 하나라도 진행 중인지 확인
   */
  const isAnyTypeRequestPending = useCallback(
    (types: ApiRequestType[]) => types.some((type) => isTypePending(type)),
    [isTypePending],
  );

  /**
   * 특정 요청 ID가 진행 중인지 확인
   */
  const isSpecificRequestPending = useCallback(
    (requestId: string) => isRequestPending(requestId),
    [isRequestPending],
  );

  /**
   * 중복 요청 방지를 위한 가드 함수
   * 요청이 진행 중이면 true를 반환하여 요청을 차단
   */
  const shouldPreventRequest = useCallback(
    (types: ApiRequestType | ApiRequestType[]) => {
      const typesArray = Array.isArray(types) ? types : [types];
      return isAnyTypeRequestPending(typesArray);
    },
    [isAnyTypeRequestPending],
  );

  return {
    isTypeRequestPending,
    isAnyTypeRequestPending,
    isSpecificRequestPending,
    shouldPreventRequest,
  };
};

/**
 * 특정 API 요청 타입에 대한 중복 방지 훅
 *
 * @param type - API 요청 타입
 * @returns 해당 타입의 중복 방지 관련 함수들
 */
export const useApiTypeDuplicatePrevention = (type: ApiRequestType) => {
  const { isTypeRequestPending, shouldPreventRequest } = useApiDuplicatePrevention();

  return {
    isPending: isTypeRequestPending(type),
    shouldPrevent: () => shouldPreventRequest(type),
  };
};
